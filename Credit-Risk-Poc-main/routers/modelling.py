from fastapi import APIRouter, HTTPException
from typing import Dict, Any
from utils import records_to_df, serialize_model_to_base64
from model_selector import recommend_models, get_model_instance, get_hyperparameter_grid
from train import split_data, compute_split_stats, train_model
import pandas as pd

router = APIRouter()


@router.post("/recommend")
def recommend(records: list[dict], target_col: str):
    df = records_to_df(records)
    if target_col not in df.columns:
        raise HTTPException(status_code=400, detail="target_col missing")
    X = df.drop(columns=[target_col])
    y = df[target_col]
    n_samples, n_features = X.shape
    from utils import detect_target_candidates, detect_task_type, detect_column_types
    col_types = detect_column_types(df)
    task = detect_task_type(y)
    imbalance = (y.value_counts().max() / max(y.value_counts().min(), 1)) if y.nunique() > 1 else 1.0
    recs = recommend_models(n_samples, n_features, imbalance, task)
    # Filter out non-serializable fields (class, etc.)
    serializable_recs = []
    for rec in recs:
        clean_rec = {k: v for k, v in rec.items() if k not in ('class',) and isinstance(v, (str, int, float, bool, list, dict, type(None)))}
        serializable_recs.append(clean_rec)
    return {"recommendations": serializable_recs}


@router.post("/train")
def train(records: list[dict], target_col: str, model_name: str, use_smote: bool = False, use_cv: bool = False):
    df = records_to_df(records)
    if target_col not in df.columns:
        raise HTTPException(status_code=400, detail="target_col missing")
    X = df.drop(columns=[target_col])
    y = df[target_col]
    col_types = __import__('utils').detect_column_types(df)
    X_train, X_val, X_test, y_train, y_val, y_test = split_data(X, y)
    model = get_model_instance(model_name, detect_task_type(y))
    prep_report = {}
    pipeline, training_info, real_names = train_model(
        X_train, y_train, col_types, target_col, prep_report, model,
        use_smote=use_smote, use_cv=use_cv, param_grid=get_hyperparameter_grid(model_name, detect_task_type(y)),
    )
    model_b64 = serialize_model_to_base64(pipeline)
    return {"training_info": training_info, "model": model_b64, "feature_names": real_names}
