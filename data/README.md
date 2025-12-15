# Dataset folder

Place training datasets here. Recommended conventions:

- Use `data/` at the project root.
- Prefer CSV files (e.g. `my_dataset.csv`).
- Keep raw source data in `data/raw/` and processed versions in `data/processed/` if you want to track preprocessing.
- If you plan to commit datasets, keep them reasonably small or use Git LFS.

Example:

- `data/raw/train.csv`
- `data/processed/train_clean.csv`

Training code may need to be updated to load files from this folder — tell me if you want me to wire the existing training scripts to read from `data/`.
