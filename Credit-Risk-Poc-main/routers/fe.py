from fastapi import APIRouter, HTTPException
from typing import Dict, Any
from utils import records_to_df
from feature_engineering import analyze_for_feature_engineering, apply_feature_engineering

router = APIRouter()


@router.post("/plan")
def plan(records: list[dict], target_col: str):
    df = records_to_df(records)
    if target_col not in df.columns:
        raise HTTPException(status_code=400, detail="target_col missing")
    X = df.drop(columns=[target_col])
    y = df[target_col]
    from utils import detect_column_types, detect_task_type
    col_types = detect_column_types(df)
    task = detect_task_type(y)
    plan = analyze_for_feature_engineering(X, y, col_types, task)
    return {"plan": plan}


@router.post("/apply")
def apply(records: list[dict], target_col: str, plan: Dict[str, Any]):
    df = records_to_df(records)
    X = df.drop(columns=[target_col])
    y = df[target_col]
    X_eng, summary = apply_feature_engineering(X, y, plan)
    return {"summary": summary, "n_features": X_eng.shape[1], "preview": X_eng.head(3).to_dict(orient="records")}
