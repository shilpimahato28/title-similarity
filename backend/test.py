from database import (
    find_similar_titles,
    find_phonetic_matches,
    check_disallowed_words,
    check_disallowed_affixes,
    check_combination,
    check_multilingual_meaning,
    is_already_applied
)
import jellyfish

title = "Police Chronicle"

print(f"\n🔍 Testing title: '{title}'")
print("="*50)

# 1. Fuzzy/Lexical
results = find_similar_titles(title)
print(f"1. Fuzzy Match:       {'❌ Found ' + str(len(results)) + ' similar' if results else '✅ No similar titles'}")

# 2. Phonetic
sdx = jellyfish.soundex(title)
mph = jellyfish.metaphone(title)
phonetic = find_phonetic_matches(sdx, mph)
print(f"2. Phonetic Match:    {'❌ Found ' + str(len(phonetic)) + ' matches' if phonetic else '✅ No phonetic matches'}")

# 3. Disallowed words
bad_words = check_disallowed_words(title)
print(f"3. Disallowed Words:  {'❌ Found: ' + str(bad_words) if bad_words else '✅ No disallowed words'}")

# 4. Affixes
bad_affixes = check_disallowed_affixes(title)
print(f"4. Prefix/Suffix:     {'❌ ' + str(bad_affixes) if bad_affixes else '✅ No bad affixes'}")

# 5. Combination
combo = check_combination(title)
print(f"5. Combination:       {'❌ ' + combo['reason'] if not combo['passed'] else '✅ Not a combination'}")

# 6. Multilingual
multi = check_multilingual_meaning(title)
print(f"6. Multilingual:      {'❌ ' + str(multi) if multi else '✅ No multilingual conflict'}")

# 7. Historical
applied = is_already_applied(title)
print(f"7. Already Applied:   {'❌ Already submitted before' if applied else '✅ Never applied before'}")