import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import OneHotEncoder, StandardScaler, LabelEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score
from xgboost import XGBClassifier
from imblearn.over_sampling import SMOTE
import joblib
import warnings
warnings.filterwarnings("ignore")

print("Training FINAL Realistic Employee Performance Model")

df = pd.read_csv("Extended_Employee_Performance_and_Productivity_Data.csv")

df['Performance_Score'] += np.random.normal(0, 0.6, len(df))
df['Performance_Score'] = df['Performance_Score'].clip(1, 5)

df['Perf_Label'] = pd.cut(
    df['Performance_Score'],
    bins=[0, 2.5, 3.75, 5],
    labels=["Needs Improvement", "Average Performer", "High Performer"]
)

df['Work_Intensity'] = df['Work_Hours_Per_Week'] + df['Overtime_Hours'] / 5
df['Experience_Level'] = df['Years_At_Company'] * 0.5 + df['Age'] * 0.2
df['Project_Load'] = df['Projects_Handled'] / (df['Team_Size'] + 1)
df['Training_Impact'] = df['Training_Hours'] / (df['Years_At_Company'] + 1)

df = df.drop(columns=['Employee_ID', 'Hire_Date', 'Performance_Score', 'Resigned'])

target = "Perf_Label"
X = df.drop(columns=[target])
y = df[target]

label_encoder = LabelEncoder()
y_encoded = label_encoder.fit_transform(y)

num_cols = X.select_dtypes(include=['int64', 'float64']).columns
cat_cols = X.select_dtypes(include=['object']).columns

preprocess = ColumnTransformer([
    ('num', StandardScaler(), num_cols),
    ('cat', OneHotEncoder(handle_unknown='ignore'), cat_cols)
])

X_train, X_test, y_train, y_test = train_test_split(
    X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
)

X_train_enc = preprocess.fit_transform(X_train)

sm = SMOTE(random_state=42)
X_resampled, y_resampled = sm.fit_resample(X_train_enc, y_train)

model = XGBClassifier(
    n_estimators=350,
    max_depth=6,
    learning_rate=0.04,
    subsample=0.85,
    colsample_bytree=0.85,
    gamma=0.2,
    reg_alpha=0.5,
    reg_lambda=1.0,
    eval_metric='mlogloss',
    random_state=42
)

model.fit(X_resampled, y_resampled)

X_test_enc = preprocess.transform(X_test)

pred = model.predict(X_test_enc)

y_test_labels = label_encoder.inverse_transform(y_test)
pred_labels = label_encoder.inverse_transform(pred)

print("\nTest Accuracy:", round(accuracy_score(y_test_labels, pred_labels), 4))
print("\nClassification Report:\n", classification_report(y_test_labels, pred_labels))

cv = cross_val_score(
    Pipeline([('preprocess', preprocess), ('model', model)]),
    X, y_encoded, cv=5
).mean()

print("\nCross Validation Accuracy:", round(cv, 4))

full_pipeline = Pipeline([
    ('preprocess', preprocess),
    ('model', model)
])

joblib.dump({
    'pipeline': full_pipeline,
    'label_encoder': label_encoder,
    'classes': label_encoder.classes_
}, "employee_perf_classifier.pkl")

print("Model saved successfully")