# Leaf model training

1. Put PlantVillage in `work/pv`, PlantDoc in `work/pd`, and create an empty folder `work`.
2. Run `python ml/1_prepare_photos.py`, `python ml/2_train.py 8`, `python ml/3_export.py` from the project root.

The scripts expect `work/leaf.json` (class names) and `work/test_groups.json` (lab photos held out by leaf). Both are in this folder.
