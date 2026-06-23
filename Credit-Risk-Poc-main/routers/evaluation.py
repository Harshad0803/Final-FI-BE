from fastapi import APIRouter, HTTPException
from utils import records_to_df
from evaluate import compute_binary_metrics, compute_regression_metrics, compute_heteroscedasticity_check
import numpy as np

router = APIRouter()


@router.post("/metrics")
def metrics(records: list[dict], target_col: str, y_proba: list[list] | None = None):
    df = records_to_df(records)
    if target_col not in df.columns:
        raise HTTPException(status_code=400, detail="target_col missing")
    y = df[target_col].to_numpy()
    if y_proba is not None:
        y_proba_arr = np.array(y_proba)
        metrics = compute_binary_metrics(y, np.round(y_proba_arr[:,1]), y_proba_arr)
    else:
        metrics = compute_regression_metrics(y, df.get("prediction", y))
    return {"metrics": metrics}


@router.post("/hetero")
def hetero(records: list[dict], target_col: str, y_proba: list[list]):
    df = records_to_df(records)
    y = df[target_col].to_numpy()
    import numpy as np
    y_proba_arr = np.array(y_proba)
    res = compute_heteroscedasticity_check(y, y_proba_arr)
    return res
