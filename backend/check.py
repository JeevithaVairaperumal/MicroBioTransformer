import json

with open("processed/options.json") as f:
    opts = json.load(f)

bacteria = opts["bacteria"]
enzymes = opts["enzymes"]
drugs = opts["drugs"]

print("ALL BACTERIA:")
for b in sorted(bacteria):
    print(" ", b)

print("\nALL ENZYMES:")
for e in sorted(enzymes):
    print(" ", e)

print("\nFIRST 50 DRUGS:")
for d in sorted(drugs)[:50]:
    print(" ", d)