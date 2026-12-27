#!/usr/bin/env python3
"""JSON stdin/stdout bridge for data profiling, statistics and publication-style figures.

Uses pandas, SciPy, statsmodels and matplotlib in the DSH bundled Python runtime.
No data leaves the machine.
"""
import json
import math
import sys


def clean_float(value):
    if value is None:
        return None
    value = float(value)
    return value if math.isfinite(value) else None


def read_table(path):
    import pandas as pd

    lower = path.lower()
    if lower.endswith(".csv"):
        return pd.read_csv(path)
    if lower.endswith(".tsv") or lower.endswith(".tab"):
        return pd.read_csv(path, sep="\t")
    if lower.endswith(".json"):
        return pd.read_json(path)
    if lower.endswith(".xlsx") or lower.endswith(".xls"):
        return pd.read_excel(path)
    raise ValueError("Unsupported data format. Use CSV, TSV, JSON or XLSX.")


def column_profile(series):
    import pandas as pd

    info = {
        "name": str(series.name),
        "dtype": str(series.dtype),
        "missing": int(series.isna().sum()),
        "unique": int(series.nunique(dropna=True)),
    }
    if pd.api.types.is_numeric_dtype(series) and not pd.api.types.is_bool_dtype(series):
        nonnull = series.dropna()
        info.update({
            "kind": "numeric",
            "mean": clean_float(nonnull.mean()) if len(nonnull) else None,
            "std": clean_float(nonnull.std(ddof=1)) if len(nonnull) > 1 else None,
            "min": clean_float(nonnull.min()) if len(nonnull) else None,
            "max": clean_float(nonnull.max()) if len(nonnull) else None,
            "median": clean_float(nonnull.median()) if len(nonnull) else None,
        })
    else:
        info["kind"] = "categorical" if series.nunique(dropna=True) <= max(20, len(series) * 0.2) else "text"
        values = [str(v)[:120] for v in series.dropna().drop_duplicates().head(5).tolist()]
        info["examples"] = values
    return info


def action_profile(req):
    df = read_table(req["path"])
    preview_rows = int(req.get("previewRows", 5))
    preview_rows = max(1, min(preview_rows, 20))
    preview = []
    for record in df.head(preview_rows).to_dict(orient="records"):
        row = {}
        for key, value in record.items():
            if value is None or (isinstance(value, float) and math.isnan(value)):
                row[str(key)] = None
            elif hasattr(value, "item"):
                row[str(key)] = value.item()
            else:
                row[str(key)] = value
        preview.append(row)
    return {
        "rows": int(len(df)),
        "columns": int(len(df.columns)),
        "duplicateRows": int(df.duplicated().sum()),
        "memoryBytes": int(df.memory_usage(deep=True).sum()),
        "columnProfiles": [column_profile(df[col]) for col in df.columns],
        "preview": preview,
    }


def action_chart_inspect(req):
    df = read_table(req["path"])
    return {
        "rows": int(len(df)),
        "columns": [column_profile(df[col]) for col in df.columns],
        "preview": df.head(min(3, len(df))).to_dict(orient="records"),
    }


def action_chart_data(req):
    import numpy as np
    import pandas as pd

    df = read_table(req["path"])
    kind = str(req.get("type") or "bar").lower()
    allowed = {"bar", "line", "scatter", "box", "hist", "heatmap", "roc", "pr", "confusion"}
    if kind not in allowed:
        raise ValueError(f"type must be one of: {', '.join(sorted(allowed))}.")

    def column(name, field, numeric=False):
        if not isinstance(name, str) or name not in df.columns:
            raise ValueError(f"{field} must name a column in the dataset.")
        if numeric and not pd.api.types.is_numeric_dtype(df[name]):
            raise ValueError(f"{field} must be numeric; got {name}.")
        return name

    def finite(values):
        output = []
        for value in values:
            try:
                number = float(value)
            except (TypeError, ValueError):
                continue
            if math.isfinite(number):
                output.append(number)
        return output

    if kind in ("bar", "line"):
        x_column = column(req.get("xColumn"), "xColumn")
        requested = req.get("valueColumns")
        if not isinstance(requested, list) or not requested:
            requested = [req.get("valueColumn")] if req.get("valueColumn") else []
        requested = [column(name, "valueColumns[]", numeric=True) for name in requested if name]
        if not requested:
            raise ValueError("Select at least one numeric value column for a bar/line chart.")
        if len(set(requested)) != len(requested):
            raise ValueError("valueColumns must not contain duplicates.")
        aggregate = str(req.get("aggregate") or "mean").lower()
        if aggregate not in ("mean", "sum", "median", "count", "none"):
            raise ValueError("aggregate must be mean, sum, median, count or none.")
        work = df[[x_column, *requested]].dropna()
        if len(work) == 0:
            raise ValueError("No complete rows remain after dropping missing values.")
        if len(work) > 200000:
            raise ValueError("Dataset is too large for the interactive chart builder (limit 200,000 rows).")
        if aggregate == "none":
            if len(work) > 5000:
                raise ValueError("Use aggregate mean/sum/median/count or reduce rows to <=5000 for an unaggregated chart.")
            x_values = [str(value) for value in work[x_column].tolist()]
            series = [{"name": name, "values": finite(work[name].tolist())} for name in requested]
        else:
            x_strings = work[x_column].astype(str)
            grouped = work.groupby(x_strings, sort=False)
            x_values = list(grouped.groups.keys())
            if len(x_values) > 200:
                raise ValueError("Too many x categories (>200); filter the dataset first.")
            series = []
            for name in requested:
                if aggregate == "count":
                    values = grouped[name].count().tolist()
                else:
                    values = getattr(grouped[name], aggregate)().tolist()
                item = {"name": name, "values": finite(values)}
                if req.get("showStd") and aggregate == "mean":
                    item["errors"] = finite(grouped[name].std(ddof=1).fillna(0.0).tolist())
                series.append(item)
        return {"type": kind, "data": {"x": x_values, "series": series}, "summary": {"rows": int(len(df)), "rowsUsed": int(len(work)), "groups": len(x_values), "aggregate": aggregate}, "mapping": {"xColumn": x_column, "valueColumns": requested}}

    if kind == "scatter":
        x_column = column(req.get("xColumn"), "xColumn", numeric=True)
        y_column = column(req.get("yColumn"), "yColumn", numeric=True)
        group_column = req.get("groupColumn") or None
        if group_column:
            group_column = column(group_column, "groupColumn")
        selected = [x_column, y_column] + ([group_column] if group_column else [])
        work = df[selected].dropna()
        if len(work) < 2:
            raise ValueError("At least two complete rows are required for a scatter plot.")
        if len(work) > 20000:
            raise ValueError("Scatter plot is limited to 20,000 rows; filter the dataset first.")
        data = {"x": finite(work[x_column].tolist()), "y": finite(work[y_column].tolist())}
        if group_column:
            data["groups"] = [str(value) for value in work[group_column].tolist()]
        return {"type": kind, "data": data, "summary": {"rows": int(len(df)), "rowsUsed": int(len(work))}, "mapping": {"xColumn": x_column, "yColumn": y_column, **({"groupColumn": group_column} if group_column else {})}}

    if kind == "hist":
        value_column = column(req.get("valueColumn"), "valueColumn", numeric=True)
        values = finite(df[value_column].dropna().tolist())
        if len(values) < 2:
            raise ValueError("At least two numeric values are required for a histogram.")
        data = {"values": values}
        if req.get("bins") is not None:
            bins = int(req["bins"])
            if bins < 3 or bins > 100:
                raise ValueError("bins must be between 3 and 100.")
            data["bins"] = bins
        return {"type": kind, "data": data, "summary": {"rows": int(len(df)), "rowsUsed": len(values)}, "mapping": {"valueColumn": value_column}}

    if kind == "box":
        category_column = column(req.get("xColumn") or req.get("categoryColumn"), "xColumn")
        value_column = column(req.get("valueColumn"), "valueColumn", numeric=True)
        work = df[[category_column, value_column]].dropna()
        if len(work) == 0:
            raise ValueError("No complete rows remain for the box plot.")
        groups = {}
        for key, group in work.groupby(work[category_column].astype(str), sort=False):
            groups[str(key)] = finite(group[value_column].tolist())
        if len(groups) > 50:
            raise ValueError("Too many box groups (>50); filter the dataset first.")
        return {"type": kind, "data": {"groups": groups}, "summary": {"rows": int(len(df)), "rowsUsed": int(len(work)), "groups": len(groups)}, "mapping": {"xColumn": category_column, "valueColumn": value_column}}

    if kind in ("roc", "pr"):
        label_column = column(req.get("labelColumn"), "labelColumn", numeric=True)
        score_column = column(req.get("scoreColumn"), "scoreColumn", numeric=True)
        work = df[[label_column, score_column]].dropna()
        if len(work) < 2:
            raise ValueError("ROC/PR needs at least two complete rows.")
        labels = [int(value) for value in work[label_column].tolist()]
        if not set(labels).issubset({0, 1}) or len(set(labels)) != 2:
            raise ValueError("labelColumn must contain both 0 and 1 classes.")
        if len(work) > 50000:
            raise ValueError("ROC/PR is limited to 50,000 rows.")
        return {"type": kind, "data": {"y_true": labels, "scores": finite(work[score_column].tolist())}, "summary": {"rows": int(len(df)), "rowsUsed": int(len(work)), "positives": sum(labels)}, "mapping": {"labelColumn": label_column, "scoreColumn": score_column}}

    if kind == "confusion":
        truth_column = column(req.get("truthColumn") or req.get("labelColumn"), "truthColumn")
        predicted_column = column(req.get("predColumn"), "predColumn")
        work = df[[truth_column, predicted_column]].dropna()
        if len(work) == 0:
            raise ValueError("No complete rows remain for the confusion matrix.")
        if len(work) > 50000:
            raise ValueError("Confusion matrix is limited to 50,000 rows.")
        labels = req.get("labels")
        if labels is not None:
            if not isinstance(labels, list) or not labels:
                raise ValueError("labels must be a non-empty array when supplied.")
            labels = [str(value) for value in labels]
        return {"type": kind, "data": {"y_true": [str(value) for value in work[truth_column].tolist()], "y_pred": [str(value) for value in work[predicted_column].tolist()], **({"labels": labels} if labels is not None else {})}, "summary": {"rows": int(len(df)), "rowsUsed": int(len(work))}, "mapping": {"truthColumn": truth_column, "predColumn": predicted_column}}

    row_column = column(req.get("rowColumn") or req.get("xColumn"), "rowColumn")
    column_column = column(req.get("columnColumn") or req.get("colColumn") or req.get("yColumn"), "columnColumn")
    value_column = column(req.get("valueColumn"), "valueColumn", numeric=True)
    work = df[[row_column, column_column, value_column]].dropna()
    if len(work) == 0:
        raise ValueError("No complete rows remain for the heatmap.")
    pivot = work.pivot_table(index=work[row_column].astype(str), columns=work[column_column].astype(str), values=value_column, aggfunc="mean")
    if len(pivot) > 80 or len(pivot.columns) > 80:
        raise ValueError("Heatmap is limited to 80x80 categories; filter the dataset first.")
    filled = pivot.isna()
    pivot = pivot.fillna(0.0)
    return {"type": kind, "data": {"matrix": [[clean_float(value) for value in row] for row in pivot.values.tolist()], "xLabels": [str(value) for value in pivot.columns.tolist()], "yLabels": [str(value) for value in pivot.index.tolist()]}, "summary": {"rows": int(len(df)), "rowsUsed": int(len(work)), "missingCellsFilledWithZero": int(filled.sum().sum())}, "mapping": {"rowColumn": row_column, "columnColumn": column_column, "valueColumn": value_column}}


def to_numeric_array(values, name):
    import numpy as np

    try:
        arr = np.asarray(values, dtype=float)
    except (TypeError, ValueError):
        raise ValueError(f"Group {name!r} contains non-numeric values.")
    arr = arr[np.isfinite(arr)]
    if len(arr) < 2:
        raise ValueError(f"Group {name!r} needs at least two finite numeric values.")
    return arr


def groups_from_request(req):
    if isinstance(req.get("groups"), dict):
        groups = {}
        for name, values in req["groups"].items():
            if not isinstance(values, list):
                raise ValueError(f"groups.{name} must be an array of numbers.")
            groups[str(name)] = to_numeric_array(values, name)
        if len(groups) < 2:
            raise ValueError("Provide at least two groups.")
        return groups
    path = req.get("path")
    if not path:
        raise ValueError("Provide inline groups or a path with valueColumn/groupColumn.")
    df = read_table(path)
    value_col, group_col = req.get("valueColumn"), req.get("groupColumn")
    if not value_col or value_col not in df.columns:
        raise ValueError("valueColumn is missing from the data.")
    if not group_col or group_col not in df.columns:
        raise ValueError("groupColumn is missing from the data.")
    values = df[[value_col, group_col]].copy()
    values[value_col] = __import__("pandas").to_numeric(values[value_col], errors="coerce")
    values = values.dropna(subset=[value_col, group_col])
    groups = {}
    for name, frame in values.groupby(group_col, sort=False):
        groups[str(name)] = to_numeric_array(frame[value_col].tolist(), name)
    if len(groups) < 2:
        raise ValueError("The data has fewer than two groups after dropping missing values.")
    return groups


def describe_group(values):
    import numpy as np
    from scipy import stats

    n = int(len(values))
    mean = clean_float(np.mean(values))
    std = clean_float(np.std(values, ddof=1)) if n > 1 else None
    result = {
        "n": n,
        "mean": mean,
        "std": std,
        "sem": clean_float(std / math.sqrt(n)) if std is not None else None,
        "median": clean_float(np.median(values)),
        "q1": clean_float(np.quantile(values, 0.25)),
        "q3": clean_float(np.quantile(values, 0.75)),
        "min": clean_float(np.min(values)),
        "max": clean_float(np.max(values)),
    }
    if std is not None and n >= 2:
        margin = stats.t.ppf(0.975, n - 1) * std / math.sqrt(n)
        result["meanCI95"] = [clean_float(mean - margin), clean_float(mean + margin)]
    else:
        result["meanCI95"] = None
    if 3 <= n <= 5000:
        shapiro = stats.shapiro(values)
        result["shapiro"] = {"statistic": clean_float(shapiro.statistic), "p": clean_float(shapiro.pvalue)}
    else:
        result["shapiro"] = None
    return result


def hedges_g(a, b):
    import numpy as np

    na, nb = len(a), len(b)
    if na + nb <= 3:
        return None, None
    pooled = math.sqrt(((na - 1) * np.var(a, ddof=1) + (nb - 1) * np.var(b, ddof=1)) / (na + nb - 2))
    if pooled == 0:
        return None, None
    d = float((np.mean(a) - np.mean(b)) / pooled)
    correction = 1 - 3 / (4 * (na + nb) - 9)
    return d, d * correction


def holm(pairs):
    ordered = sorted(range(len(pairs)), key=lambda i: pairs[i]["pValue"])
    m = len(pairs)
    previous = 0.0
    for rank, idx in enumerate(ordered):
        adjusted = min(1.0, max(previous, pairs[idx]["pValue"] * (m - rank)))
        previous = adjusted
        pairs[idx]["pAdjustedHolm"] = clean_float(adjusted)
        pairs[idx]["significantAfterHolm"] = bool(adjusted < 0.05)
    return pairs


def action_compare(req):
    import numpy as np
    from scipy import stats

    groups = groups_from_request(req)
    names = list(groups.keys())
    arrays = [groups[name] for name in names]
    if len(names) > 12:
        raise ValueError("At most 12 groups are supported per comparison.")
    requested = req.get("test", "auto")
    if requested not in ("auto", "welch", "student", "mannwhitney", "anova", "kruskal"):
        raise ValueError("test must be auto, welch, student, mannwhitney, anova or kruskal.")
    descriptions = {name: describe_group(groups[name]) for name in names}
    shapiro_all_ok = all(d["shapiro"] is None or d["shapiro"]["p"] >= 0.05 for d in descriptions.values())
    levene = None
    if all(len(arr) >= 2 for arr in arrays):
        lev = stats.levene(*arrays, center="median")
        levene = {"statistic": clean_float(lev.statistic), "p": clean_float(lev.pvalue)}
    equal_var_ok = levene is None or levene["p"] >= 0.05
    if len(names) == 2:
        if requested in ("anova", "kruskal"):
            test_name = requested
        else:
            test_name = requested
            if requested == "auto":
                test_name = "welch" if shapiro_all_ok else "mannwhitney"
            if requested in ("welch", "student") and not shapiro_all_ok:
                assumption_note = "Normality looks questionable; the requested parametric test was still run as an exploratory result."
            else:
                assumption_note = None
    else:
        if requested in ("welch", "student", "mannwhitney"):
            raise ValueError("Use auto, anova or kruskal for more than two groups.")
        test_name = requested
        if requested == "auto":
            test_name = "anova" if shapiro_all_ok and equal_var_ok else "kruskal"
        assumption_note = None if test_name == "kruskal" else ("Normality or equal variance looks questionable; the requested parametric test was still run as an exploratory result." if not (shapiro_all_ok and equal_var_ok) else None)
    if test_name == "anova" and len(names) < 2:
        raise ValueError("ANOVA requires at least two groups.")
    if test_name in ("welch", "student", "mannwhitney") and len(names) != 2:
        raise ValueError("Welch/Student/Mann-Whitney require exactly two groups.")
    effect = None
    details = {"test": test_name, "alternative": "two-sided"}
    if test_name in ("welch", "student"):
        res = stats.ttest_ind(arrays[0], arrays[1], equal_var=(test_name == "student"))
        d, g = hedges_g(arrays[0], arrays[1])
        details["df"] = clean_float(getattr(res, "df", None))
        effect = {"name": "cohens_d", "value": clean_float(d), "hedges_g": clean_float(g)}
    elif test_name == "mannwhitney":
        res = stats.mannwhitneyu(arrays[0], arrays[1], alternative="two-sided")
        n1, n2 = len(arrays[0]), len(arrays[1])
        common = float(res.statistic) / (n1 * n2)
        effect = {"name": "common_language", "value": clean_float(common), "rank_biserial_abs": clean_float(abs(2 * common - 1))}
    elif test_name == "anova":
        res = stats.f_oneway(*arrays)
        all_values = np.concatenate(arrays)
        grand = np.mean(all_values)
        ss_between = sum(len(arr) * (np.mean(arr) - grand) ** 2 for arr in arrays)
        ss_total = float(np.sum((all_values - grand) ** 2))
        effect = {"name": "eta_squared", "value": clean_float(ss_between / ss_total) if ss_total > 0 else None}
        details["dfBetween"] = len(arrays) - 1
        details["dfWithin"] = len(all_values) - len(arrays)
    else:  # kruskal
        res = stats.kruskal(*arrays)
        n = sum(len(arr) for arr in arrays)
        k = len(arrays)
        h = float(res.statistic)
        effect = {"name": "epsilon_squared", "value": clean_float(max(0.0, min(1.0, (h - k + 1) / (n - k)))) if n > k else None}
        details["df"] = k - 1
    p = clean_float(res.pvalue)
    result = {
        "groups": {name: {"summary": descriptions[name], "values": [clean_float(v) for v in groups[name]]} for name in names},
        "assumptions": {"shapiroAllNormal": bool(shapiro_all_ok), "levene": levene, "equalVarianceLooksOk": bool(equal_var_ok)},
        "test": details, "statistic": clean_float(res.statistic), "pValue": p, "effectSize": effect, "alpha": 0.05,
        "significant": bool(p is not None and p < 0.05),
        "caveat": "Statistical significance is not practical importance or causation. Check study design, independence, multiple comparisons and effect-size uncertainty.",
    }
    if assumption_note:
        result["assumptionNote"] = assumption_note
    if len(names) > 2 and result["significant"]:
        pairs = []
        for i in range(len(names)):
            for j in range(i + 1, len(names)):
                a, b = groups[names[i]], groups[names[j]]
                if test_name == "kruskal":
                    rr = stats.mannwhitneyu(a, b, alternative="two-sided")
                    method = "mannwhitney"
                else:
                    rr = stats.ttest_ind(a, b, equal_var=False)
                    method = "welch"
                pairs.append({"a": names[i], "b": names[j], "method": method, "statistic": clean_float(rr.statistic), "pValue": clean_float(rr.pvalue)})
        result["posthoc"] = holm(pairs)
    return result


def action_correlate(req):
    import numpy as np
    import pandas as pd
    from scipy import stats

    if req.get("path"):
        df = read_table(req["path"])
        xname, yname = req.get("xColumn"), req.get("yColumn")
        if not xname or xname not in df.columns or not yname or yname not in df.columns:
            raise ValueError("xColumn and yColumn must exist in the data.")
        work = df[[xname, yname]].apply(pd.to_numeric, errors="coerce").dropna()
        x = work[xname].to_numpy(dtype=float)
        y = work[yname].to_numpy(dtype=float)
    else:
        if not isinstance(req.get("x"), list) or not isinstance(req.get("y"), list):
            raise ValueError("Provide x and y arrays or path/xColumn/yColumn.")
        if len(req["x"]) != len(req["y"]):
            raise ValueError("x and y must have the same length.")
        try:
            x = np.asarray(req["x"], dtype=float)
            y = np.asarray(req["y"], dtype=float)
        except (TypeError, ValueError):
            raise ValueError("x and y must be numeric.")
        mask = np.isfinite(x) & np.isfinite(y)
        x, y = x[mask], y[mask]
    if len(x) < 3:
        raise ValueError("Correlation needs at least three complete pairs.")
    method = req.get("method", "auto")
    if method not in ("auto", "pearson", "spearman", "kendall"):
        raise ValueError("method must be auto, pearson, spearman or kendall.")
    if method == "auto":
        normal = True
        if len(x) <= 5000:
            normal = stats.shapiro(x).pvalue >= 0.05 and stats.shapiro(y).pvalue >= 0.05
        method = "pearson" if normal else "spearman"
    if method == "pearson":
        res = stats.pearsonr(x, y)
    elif method == "spearman":
        res = stats.spearmanr(x, y)
    else:
        res = stats.kendalltau(x, y)
    slope, intercept, _, _, _ = stats.linregress(x, y)
    return {
        "method": method, "n": int(len(x)), "statistic": clean_float(res.statistic), "pValue": clean_float(res.pvalue),
        "effectSizeName": "r" if method != "kendall" else "tau", "linearFit": {"slope": clean_float(slope), "intercept": clean_float(intercept)},
        "caveat": "Correlation does not establish causation; inspect the scatter plot and potential confounders.",
    }


def action_power(req):
    from scipy import stats
    import statsmodels.stats.power as smp
    from statsmodels.stats.proportion import proportion_effectsize

    design = req.get("design")
    alpha = float(req.get("alpha", 0.05))
    desired = float(req.get("desiredPower", 0.8))
    if not (0 < alpha < 1):
        raise ValueError("alpha must be between 0 and 1.")
    if not (0 < desired < 1):
        raise ValueError("desiredPower must be between 0 and 1.")
    n_per = req.get("nPerGroup")
    if n_per is not None:
        n_per = int(n_per)
        if n_per < 2:
            raise ValueError("nPerGroup must be at least 2.")
    out = {"design": design, "alpha": alpha, "desiredPower": desired}
    if design == "two_sample_t":
        d = abs(float(req["effectSize"]))
        if d <= 0:
            raise ValueError("effectSize (Cohen's d) must be nonzero.")
        obj = smp.TTestIndPower()
        solved = obj.solve_power(effect_size=d, alpha=alpha, power=desired, ratio=1, alternative="two-sided")
        required = int(math.ceil(solved))
        used = n_per or required
        achieved = obj.power(effect_size=d, nobs1=used, alpha=alpha, ratio=1, alternative="two-sided")
        out.update({"effectSize": d, "effectSizeName": "cohens_d", "requiredNPerGroup": required, "requiredTotalN": required * 2, "nPerGroupUsed": used, "achievedPower": clean_float(achieved)})
    elif design == "one_way_anova":
        f = abs(float(req["effectSize"]))
        if f <= 0:
            raise ValueError("effectSize (Cohen's f) must be nonzero.")
        k = int(req.get("kGroups", 3))
        if k < 2:
            raise ValueError("kGroups must be at least 2.")
        obj = smp.FTestAnovaPower()
        solved = obj.solve_power(effect_size=f, alpha=alpha, power=desired, k_groups=k)
        total_req = int(math.ceil(solved))
        required_per = int(math.ceil(total_req / k))
        used_per = n_per or required_per
        used_total = used_per * k
        achieved = obj.power(effect_size=f, nobs=used_total, alpha=alpha, k_groups=k)
        out.update({"effectSize": f, "effectSizeName": "cohens_f", "kGroups": k, "requiredNPerGroup": required_per, "requiredTotalN": required_per * k, "nPerGroupUsed": used_per, "achievedPower": clean_float(achieved)})
    elif design == "two_proportions":
        p1, p2 = float(req["p1"]), float(req["p2"])
        if not (0 < p1 < 1 and 0 < p2 < 1):
            raise ValueError("p1 and p2 must each be between 0 and 1.")
        if abs(p1 - p2) < 1e-12:
            raise ValueError("p1 and p2 must differ.")
        h = abs(float(proportion_effectsize(p1, p2)))
        obj = smp.NormalIndPower()
        solved = obj.solve_power(effect_size=h, alpha=alpha, power=desired, ratio=1, alternative="two-sided")
        required = int(math.ceil(solved))
        used = n_per or required
        achieved = obj.power(effect_size=h, nobs1=used, alpha=alpha, ratio=1, alternative="two-sided")
        out.update({"p1": p1, "p2": p2, "effectSize": clean_float(h), "effectSizeName": "cohens_h", "requiredNPerGroup": required, "requiredTotalN": required * 2, "nPerGroupUsed": used, "achievedPower": clean_float(achieved)})
    elif design == "correlation":
        r = abs(float(req["effectSize"]))
        if not (0 < r < 1):
            raise ValueError("effectSize (|r|) must be between 0 and 1.")
        zr = math.atanh(r)
        z_alpha = stats.norm.ppf(1 - alpha / 2)
        z_power = stats.norm.ppf(desired)
        required = int(math.ceil(((z_alpha + z_power) / zr) ** 2 + 3))
        used = n_per or required
        delta = zr * math.sqrt(max(0, used - 3))
        achieved = 1 - stats.norm.cdf(z_alpha - delta) + stats.norm.cdf(-z_alpha - delta)
        out.update({"effectSize": r, "effectSizeName": "pearson_r", "requiredNPerGroup": required, "requiredTotalN": required, "nPerGroupUsed": used, "achievedPower": clean_float(achieved)})
    else:
        raise ValueError("design must be two_sample_t, one_way_anova, two_proportions or correlation.")
    out["caveat"] = "Power calculations are approximations based on the stated effect size, alpha, allocation and test assumptions. Pilot data, clustering, attrition and multiple outcomes require more advanced planning."
    return out


PALETTES = {
    "colorblind": ["#0072B2", "#D55E00", "#009E73", "#CC79A7", "#E69F00", "#56B4E9", "#F0E442", "#333333"],
    "ocean": ["#2563EB", "#0D9488", "#F59E0B", "#7C3AED", "#EF4444", "#0891B2", "#64748B"],
    "warm": ["#B45309", "#DC2626", "#7C2D12", "#D97706", "#9D174D", "#4B5563"],
    "forest": ["#15803D", "#0F766E", "#65A30D", "#A16207", "#047857", "#475569"],
}


def setup_matplotlib(req):
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    theme = req.get("theme", "colorblind")
    colors = PALETTES.get(theme, PALETTES["colorblind"])
    try:
        plt.style.use("seaborn-v0_8-whitegrid")
    except OSError:
        pass
    plt.rcParams.update({
        "font.family": "sans-serif",
        "font.sans-serif": ["Microsoft YaHei", "SimHei", "Noto Sans CJK SC", "DejaVu Sans"],
        "axes.unicode_minus": False,
        "axes.edgecolor": "#94a3b8",
        "axes.labelcolor": "#1e293b",
        "xtick.color": "#334155",
        "ytick.color": "#334155",
        "text.color": "#0f172a",
        "figure.facecolor": "white",
        "axes.facecolor": "white",
        "grid.color": "#e2e8f0",
        "grid.linewidth": 0.6,
    })
    return plt, colors


def action_plot(req):
    import numpy as np
    import matplotlib.pyplot as plt

    chart_type = req.get("type")
    if chart_type not in ("bar", "line", "scatter", "box", "hist", "heatmap", "roc", "pr", "confusion"):
        raise ValueError("type must be bar, line, scatter, box, hist, heatmap, roc, pr or confusion.")
    width = max(3.0, min(float(req.get("width", 9)), 20))
    height = max(2.5, min(float(req.get("height", 5.5)), 16))
    dpi = int(req.get("dpi", 180))
    dpi = max(72, min(dpi, 600))
    plt, colors = setup_matplotlib(req)
    data = req.get("data") or {}
    figure, ax = plt.subplots(figsize=(width, height), dpi=dpi)
    title = req.get("title") or ""
    xlabel, ylabel = req.get("xLabel") or "", req.get("yLabel") or ""
    if chart_type in ("bar", "line"):
        x = data.get("x")
        series = data.get("series")
        if not isinstance(series, list) or not series:
            raise ValueError("data.series must be a non-empty array of {name, values}.")
        lengths = [len(item.get("values", [])) for item in series]
        if not all(isinstance(item.get("values"), list) for item in series) or len(set(lengths)) != 1 or not lengths or lengths[0] == 0:
            raise ValueError("Each series.values must be a non-empty array of equal length.")
        n = lengths[0]
        if x is None:
            x = list(range(1, n + 1))
        if not isinstance(x, list) or len(x) != n:
            raise ValueError("data.x must match series length.")
        if chart_type == "bar":
            xval = np.arange(n)
            count = len(series)
            bar_width = 0.8 / count
            for i, item in enumerate(series):
                values = [float(v) for v in item["values"]]
                errors = item.get("errors")
                offset = (i - (count - 1) / 2) * bar_width
                ax.bar(xval + offset, values, bar_width, label=str(item.get("name", f"Series {i+1}")), color=colors[i % len(colors)], yerr=errors if isinstance(errors, list) else None, capsize=3 if errors else 0, edgecolor="white", linewidth=0.6)
            ax.set_xticks(xval)
            ax.set_xticklabels([str(v) for v in x], rotation=25 if any(len(str(v)) > 8 for v in x) else 0, ha="right" if any(len(str(v)) > 8 for v in x) else "center")
        else:
            for i, item in enumerate(series):
                values = [float(v) for v in item["values"]]
                if all(isinstance(v, (int, float)) for v in x):
                    xs = x
                else:
                    xs = np.arange(n)
                ax.plot(xs, values, marker="o", linewidth=1.8, markersize=5, label=str(item.get("name", f"Series {i+1}")), color=colors[i % len(colors)])
                errors = item.get("errors")
                if isinstance(errors, list) and len(errors) == n:
                    ax.errorbar(xs, values, yerr=[float(v) for v in errors], fmt="none", ecolor=colors[i % len(colors)], capsize=3, alpha=0.75)
            if not all(isinstance(v, (int, float)) for v in x):
                ax.set_xticks(np.arange(n))
                ax.set_xticklabels([str(v) for v in x], rotation=25 if any(len(str(v)) > 8 for v in x) else 0, ha="right" if any(len(str(v)) > 8 for v in x) else "center")
        ax.legend(frameon=False)
    elif chart_type == "scatter":
        x, y = data.get("x"), data.get("y")
        if not isinstance(x, list) or not isinstance(y, list) or len(x) != len(y) or len(x) < 2:
            raise ValueError("data.x and data.y must be numeric arrays of equal length (>=2).")
        x = np.asarray(x, dtype=float)
        y = np.asarray(y, dtype=float)
        groups = data.get("groups")
        if isinstance(groups, list) and len(groups) == len(x):
            for i, group in enumerate(dict.fromkeys(groups)):
                mask = np.array([g == group for g in groups])
                ax.scatter(x[mask], y[mask], s=42, alpha=0.8, label=str(group), color=colors[i % len(colors)], edgecolors="white", linewidths=0.5)
            ax.legend(frameon=False)
        else:
            ax.scatter(x, y, s=42, alpha=0.8, color=colors[0], edgecolors="white", linewidths=0.5)
        if req.get("trendline"):
            fit = np.polyfit(x, y, 1)
            grid = np.linspace(float(np.min(x)), float(np.max(x)), 100)
            ax.plot(grid, fit[0] * grid + fit[1], "--", color=colors[1 % len(colors)], linewidth=1.5)
    elif chart_type == "box":
        groups = data.get("groups")
        if not isinstance(groups, dict) or not groups:
            raise ValueError("data.groups must be an object of label -> numeric array.")
        names = list(groups.keys())
        arrays = [np.asarray(groups[name], dtype=float) for name in names]
        box = ax.boxplot(arrays, tick_labels=names, patch_artist=True, medianprops={"color": "#0f172a", "linewidth": 1.6}, whiskerprops={"color": "#64748b"}, capprops={"color": "#64748b"}, flierprops={"marker": "o", "markersize": 4})
        for i, patch in enumerate(box["boxes"]):
            patch.set_facecolor(colors[i % len(colors)])
            patch.set_alpha(0.55)
            patch.set_edgecolor(colors[i % len(colors)])
        ax.tick_params(axis="x", rotation=20 if any(len(name) > 10 for name in names) else 0)
    elif chart_type == "hist":
        values = data.get("values")
        if not isinstance(values, list) or len(values) < 2:
            raise ValueError("data.values must contain at least two numbers.")
        bins = int(data.get("bins") or 20)
        ax.hist([float(v) for v in values], bins=max(3, min(bins, 100)), color=colors[0], edgecolor="white", alpha=0.88)
    elif chart_type in ("roc", "pr"):
        y_true, scores = data.get("y_true"), data.get("scores")
        if not isinstance(y_true, list) or not isinstance(scores, list) or len(y_true) != len(scores) or len(y_true) < 2:
            raise ValueError("data.y_true and data.scores must be numeric arrays of equal length (>=2).")
        y_true = np.asarray(y_true, dtype=int)
        scores = np.asarray(scores, dtype=float)
        if not set(np.unique(y_true).tolist()).issubset({0, 1}) or not np.all(np.isfinite(scores)):
            raise ValueError("y_true must contain only 0/1 labels and scores must be finite.")
        positives = int(np.sum(y_true == 1)); negatives = len(y_true) - positives
        if positives == 0 or negatives == 0:
            raise ValueError("ROC/PR curves require both positive (1) and negative (0) cases.")
        order = np.argsort(-scores, kind="stable")
        y_sorted, s_sorted = y_true[order], scores[order]
        tps = np.cumsum(y_sorted == 1); fps = np.cumsum(y_sorted == 0)
        tpr = tps / positives; fpr = fps / negatives; precision = tps / np.maximum(tps + fps, 1)
        if chart_type == "roc":
            xx = np.concatenate([[0.0], fpr, [1.0]]); yy = np.concatenate([[0.0], tpr, [1.0]])
            auc_value = float(np.trapezoid(yy, xx) if hasattr(np, "trapezoid") else np.trapz(yy, xx))
            ax.plot(xx, yy, linewidth=2.2, color=colors[0], label=f"AUC = {auc_value:.3f}")
            ax.plot([0, 1], [0, 1], "--", color="#94a3b8", linewidth=1.2, label="Chance")
            ax.set_xlabel(xlabel or "False positive rate", fontsize=11); ax.set_ylabel(ylabel or "True positive rate", fontsize=11)
            ax.set_xlim(0, 1); ax.set_ylim(0, 1.01)
        else:
            recall = tpr; baseline = positives / len(y_true)
            # Average precision (area under the PR curve, sorted by recall).
            order_pr = np.argsort(recall, kind="stable"); r = recall[order_pr]; p = precision[order_pr]
            ap_value = float(np.sum(np.diff(np.concatenate([[0.0], r])) * p)) if len(r) else 0.0
            ax.step(r, p, where="post", linewidth=2.2, color=colors[0], label=f"AP ≈ {ap_value:.3f}")
            ax.axhline(baseline, linestyle="--", color="#94a3b8", linewidth=1.2, label=f"Prevalence = {baseline:.3f}")
            ax.set_xlabel(xlabel or "Recall", fontsize=11); ax.set_ylabel(ylabel or "Precision", fontsize=11); ax.set_xlim(0, 1); ax.set_ylim(0, 1.01)
        ax.legend(frameon=False, loc="lower left" if chart_type == "pr" else "lower right")
    elif chart_type == "confusion":
        y_true, y_pred = data.get("y_true"), data.get("y_pred")
        if not isinstance(y_true, list) or not isinstance(y_pred, list) or len(y_true) != len(y_pred) or len(y_true) < 1:
            raise ValueError("data.y_true and data.y_pred must be arrays of equal length.")
        labels = data.get("labels")
        if labels is None:
            labels = sorted(set(map(str, y_true)) | set(map(str, y_pred)))
        if not isinstance(labels, list) or not labels:
            raise ValueError("data.labels must be a non-empty array when supplied.")
        labels = [str(label) for label in labels]
        index = {label: i for i, label in enumerate(labels)}
        matrix = np.zeros((len(labels), len(labels)), dtype=int)
        for true_value, predicted_value in zip(y_true, y_pred):
            key_true, key_pred = str(true_value), str(predicted_value)
            if key_true not in index or key_pred not in index:
                raise ValueError("y_true/y_pred contain labels missing from data.labels.")
            matrix[index[key_true], index[key_pred]] += 1
        im = ax.imshow(matrix, cmap="Blues", aspect="auto")
        figure.colorbar(im, ax=ax, fraction=0.046, pad=0.04, label="Count")
        ax.set_xticks(np.arange(len(labels))); ax.set_xticklabels(labels, rotation=25 if any(len(label) > 8 for label in labels) else 0, ha="right")
        ax.set_yticks(np.arange(len(labels))); ax.set_yticklabels(labels)
        ax.set_xlabel(xlabel or "Predicted label", fontsize=11); ax.set_ylabel(ylabel or "True label", fontsize=11)
        threshold = matrix.max() / 2 if matrix.size else 0
        for r in range(matrix.shape[0]):
            for c in range(matrix.shape[1]):
                ax.text(c, r, str(int(matrix[r, c])), ha="center", va="center", fontsize=11, fontweight="bold", color="white" if matrix[r, c] > threshold else "#0f172a")
        ax.grid(False)
    else:  # heatmap
        matrix = data.get("matrix")
        if not isinstance(matrix, list) or not matrix or not all(isinstance(row, list) for row in matrix):
            raise ValueError("data.matrix must be a non-empty 2D numeric array.")
        arr = np.asarray(matrix, dtype=float)
        if arr.ndim != 2 or arr.shape[0] < 1 or arr.shape[1] < 1:
            raise ValueError("data.matrix must be rectangular.")
        im = ax.imshow(arr, cmap=req.get("cmap", "viridis"), aspect="auto")
        figure.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
        xlabels = data.get("xLabels") or data.get("colLabels")
        ylabels = data.get("yLabels") or data.get("rowLabels")
        if isinstance(xlabels, list) and len(xlabels) == arr.shape[1]:
            ax.set_xticks(np.arange(arr.shape[1])); ax.set_xticklabels([str(v) for v in xlabels], rotation=25 if any(len(str(v)) > 8 for v in xlabels) else 0, ha="right" if any(len(str(v)) > 8 for v in xlabels) else "center")
        if isinstance(ylabels, list) and len(ylabels) == arr.shape[0]:
            ax.set_yticks(np.arange(arr.shape[0])); ax.set_yticklabels([str(v) for v in ylabels])
        if arr.size <= 120:
            for r in range(arr.shape[0]):
                for c in range(arr.shape[1]):
                    ax.text(c, r, f"{arr[r,c]:.3g}", ha="center", va="center", fontsize=8, color="white" if arr[r,c] > np.nanmean(arr) else "#0f172a")
        ax.grid(False)
    if title:
        ax.set_title(title, fontsize=14, fontweight="bold", pad=12)
    if xlabel:
        ax.set_xlabel(xlabel, fontsize=11)
    if ylabel:
        ax.set_ylabel(ylabel, fontsize=11)
    for spine in ("top", "right"):
        ax.spines[spine].set_visible(False)
    figure.tight_layout()
    written = []
    for output in req["outputs"]:
        figure.savefig(output, dpi=dpi, bbox_inches="tight")
        written.append(output)
    plt.close(figure)
    return {"written": written, "width": width, "height": height, "dpi": dpi, "theme": req.get("theme", "colorblind")}


def action_clean(req):
    import pandas as pd

    df = read_table(req["path"])
    input_rows, input_columns = int(df.shape[0]), int(df.shape[1])
    operations = {}

    columns = req.get("selectColumns")
    if columns is not None:
        if not isinstance(columns, list) or not columns:
            raise ValueError("selectColumns must be a non-empty list of column names.")
        columns = [str(item) for item in columns]
        missing = [item for item in columns if item not in df.columns]
        if missing:
            raise ValueError("Unknown selected columns: " + ", ".join(missing))
        df = df[columns].copy()
        operations["selectedColumns"] = len(columns)

    required = req.get("requireColumns") or []
    if not isinstance(required, list):
        raise ValueError("requireColumns must be a list of column names.")
    if required:
        required = [str(item) for item in required]
        missing = [item for item in required if item not in df.columns]
        if missing:
            raise ValueError("Unknown required columns: " + ", ".join(missing))
        before = int(len(df))
        df = df.dropna(subset=required)
        operations["droppedMissingRows"] = before - int(len(df))

    fill = str(req.get("fillNumeric") or "")
    if fill:
        if fill not in {"mean", "median", "zero"}:
            raise ValueError("fillNumeric must be empty, mean, median or zero.")
        numeric = [column for column in df.columns if pd.api.types.is_numeric_dtype(df[column]) and not pd.api.types.is_bool_dtype(df[column])]
        for column in numeric:
            if fill == "zero":
                df[column] = df[column].fillna(0)
            else:
                value = df[column].mean() if fill == "mean" else df[column].median()
                if pd.notna(value):
                    df[column] = df[column].fillna(value)
        operations["filledNumericColumns"] = len(numeric)

    if bool(req.get("trimText")):
        text_columns = [column for column in df.columns if not pd.api.types.is_numeric_dtype(df[column]) and not pd.api.types.is_bool_dtype(df[column])]
        for column in text_columns:
            df[column] = df[column].map(lambda value: value.strip() if isinstance(value, str) else value)
        operations["trimmedTextColumns"] = len(text_columns)

    if bool(req.get("dropDuplicates")):
        before = int(len(df))
        df = df.drop_duplicates()
        operations["droppedDuplicateRows"] = before - int(len(df))

    if bool(req.get("dropAllEmptyRows")):
        before = int(len(df))
        df = df.dropna(how="all")
        operations["droppedEmptyRows"] = before - int(len(df))

    if bool(req.get("dropEmptyColumns")):
        before = int(len(df.columns))
        df = df.dropna(axis=1, how="all")
        operations["droppedEmptyColumns"] = before - int(len(df.columns))

    output = req.get("output")
    if not isinstance(output, str) or not output:
        raise ValueError("output must be a non-empty CSV path.")
    df.to_csv(output, index=False)
    preview = json.loads(df.head(min(5, int(len(df)))).to_json(orient="records"))
    return {
        "inputRows": input_rows,
        "inputColumns": input_columns,
        "outputRows": int(df.shape[0]),
        "outputColumns": int(df.shape[1]),
        "operations": operations,
        "preview": preview,
    }


def dispatch(req):
    action = req.get("action")
    if action == "profile":
        return action_profile(req)
    if action == "chart_inspect":
        return action_chart_inspect(req)
    if action == "chart_data":
        return action_chart_data(req)
    if action == "compare":
        return action_compare(req)
    if action == "correlate":
        return action_correlate(req)
    if action == "power":
        return action_power(req)
    if action == "plot":
        return action_plot(req)
    if action == "clean":
        return action_clean(req)
    raise ValueError(f"Unknown action: {action}")


def encode_response(request):
    try:
        result = dispatch(request)
        return json.dumps({"ok": True, "result": result}, ensure_ascii=False), 0
    except Exception as exc:
        payload = json.dumps({"ok": False, "error": {"code": "DATA_ANALYSIS_ERROR", "message": str(exc)[:1500]}}, ensure_ascii=False)
        return payload, 1


def run_worker():
    for raw in sys.stdin.buffer:
        if not raw.strip():
            continue
        try:
            request = json.loads(raw.decode("utf-8"))
        except Exception as exc:
            payload = json.dumps({"ok": False, "error": {"code": "DATA_ANALYSIS_ERROR", "message": str(exc)[:1500]}}, ensure_ascii=False)
        else:
            payload, _ = encode_response(request)
        sys.stdout.buffer.write(payload.encode("utf-8") + b"\n")
        sys.stdout.buffer.flush()
    return 0


def main():
    if "--worker" in sys.argv[1:]:
        return run_worker()
    try:
        raw = sys.stdin.buffer.read().decode("utf-8")
        request = json.loads(raw)
        payload, code = encode_response(request)
        sys.stdout.buffer.write(payload.encode("utf-8"))
        return code
    except Exception as exc:
        payload = json.dumps({"ok": False, "error": {"code": "DATA_ANALYSIS_ERROR", "message": str(exc)[:1500]}}, ensure_ascii=False)
        sys.stdout.buffer.write(payload.encode("utf-8"))
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
