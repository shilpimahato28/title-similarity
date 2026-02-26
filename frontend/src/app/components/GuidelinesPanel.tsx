import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ScrollArea } from "./ui/scroll-area";
import {
  Shield,
  Ban,
  Merge,
  Globe,
  Clock,
  Lightbulb,
  BookOpen,
} from "lucide-react";
import { Badge } from "./ui/badge";
import {
  disallowedWords,
  periodicityWords,
  commonPrefixes,
  commonSuffixes,
} from "../utils/titleValidation";

export function GuidelinesPanel() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Validation Guidelines
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Understanding the rules for title verification
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="rules" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="rules">Rules</TabsTrigger>
            <TabsTrigger value="restricted">Restricted Words</TabsTrigger>
          </TabsList>

          <TabsContent value="rules" className="space-y-4">
            <ScrollArea className="h-[500px] pr-4">
              <div className="space-y-4">
                {/* Similarity Check */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-blue-500" />
                    <h3 className="font-semibold">Similarity Check</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    New titles must not exceed 80% similarity with existing
                    titles. The system uses:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-6 list-disc">
                    <li>Phonetic matching (Soundex algorithm)</li>
                    <li>String distance calculation</li>
                    <li>Word overlap analysis</li>
                    <li>Spelling variation detection</li>
                  </ul>
                </div>

                {/* Disallowed Words */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Ban className="h-4 w-4 text-red-500" />
                    <h3 className="font-semibold">Disallowed Words</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Titles cannot contain government or sensitive keywords such
                    as: Police, Crime, CBI, CID, Army, Military, Intelligence,
                    etc.
                  </p>
                </div>

                {/* Title Combination */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Merge className="h-4 w-4 text-purple-500" />
                    <h3 className="font-semibold">
                      No Title Combinations
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    New titles cannot be formed by combining existing titles.
                  </p>
                  <div className="text-sm bg-muted p-3 rounded-lg">
                    <p className="font-medium mb-1">Example:</p>
                    <p className="text-muted-foreground">
                      If "Hindu" and "Indian Express" exist, then "Hindu Indian
                      Express" is not allowed.
                    </p>
                  </div>
                </div>

                {/* Periodicity Addition */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-500" />
                    <h3 className="font-semibold">
                      No Periodicity Addition
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Cannot add time-based words to existing titles.
                  </p>
                  <div className="text-sm bg-muted p-3 rounded-lg">
                    <p className="font-medium mb-1">Example:</p>
                    <p className="text-muted-foreground">
                      If "Times" exists, "Daily Times" or "Weekly Times" is not
                      allowed.
                    </p>
                  </div>
                </div>

                {/* Cross-Language */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-green-500" />
                    <h3 className="font-semibold">
                      Cross-Language Similarity
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Titles with similar meanings in different languages are
                    rejected.
                  </p>
                  <div className="text-sm bg-muted p-3 rounded-lg">
                    <p className="font-medium mb-1">Example:</p>
                    <p className="text-muted-foreground">
                      If "Daily Evening" exists, "Pratidin Sandhya" (Hindi for
                      Daily Evening) is not allowed.
                    </p>
                  </div>
                </div>

                {/* Conceptual Theme */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-yellow-500" />
                    <h3 className="font-semibold">Conceptual Themes</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Titles conveying the same conceptual theme are flagged.
                  </p>
                  <div className="text-sm bg-muted p-3 rounded-lg">
                    <p className="font-medium mb-1">Example:</p>
                    <p className="text-muted-foreground">
                      "Morning Herald", "Sunrise Chronicle", "Dawn Dispatch"
                      all imply morning publications.
                    </p>
                  </div>
                </div>

                {/* Prefix/Suffix */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-cyan-500" />
                    <h3 className="font-semibold">
                      Common Prefixes & Suffixes
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    These words are normalized during comparison:
                  </p>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-medium mb-1">Prefixes:</p>
                      <div className="flex flex-wrap gap-1">
                        {commonPrefixes.map((word) => (
                          <Badge key={word} variant="secondary" className="text-xs">
                            {word}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-1">Suffixes:</p>
                      <div className="flex flex-wrap gap-1">
                        {commonSuffixes.slice(0, 10).map((word) => (
                          <Badge key={word} variant="secondary" className="text-xs">
                            {word}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="restricted" className="space-y-4">
            <ScrollArea className="h-[500px] pr-4">
              <div className="space-y-4">
                {/* Disallowed Words */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Ban className="h-4 w-4 text-red-500" />
                    <h3 className="font-semibold">Disallowed Words</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Government and sensitive keywords that cannot be used in
                    titles:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {disallowedWords.map((word) => (
                      <Badge
                        key={word}
                        variant="destructive"
                        className="uppercase"
                      >
                        {word}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Periodicity Words */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-500" />
                    <h3 className="font-semibold">Periodicity Words</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    These words cannot be added to existing titles:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {periodicityWords.map((word) => (
                      <Badge key={word} variant="outline" className="capitalize">
                        {word}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Language Examples */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-green-500" />
                    <h3 className="font-semibold">Common Translations</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Examples of English-Hindi word pairs that are checked:
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 p-2 bg-muted rounded">
                      <span className="font-medium">Daily</span>
                      <span className="text-muted-foreground">↔</span>
                      <span>Dainik, Pratidin</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-muted rounded">
                      <span className="font-medium">News</span>
                      <span className="text-muted-foreground">↔</span>
                      <span>Samachar, Khabar</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-muted rounded">
                      <span className="font-medium">India</span>
                      <span className="text-muted-foreground">↔</span>
                      <span>Bharat, Hindustan</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-muted rounded">
                      <span className="font-medium">Morning</span>
                      <span className="text-muted-foreground">↔</span>
                      <span>Prabhaat, Sakaal</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-muted rounded">
                      <span className="font-medium">Evening</span>
                      <span className="text-muted-foreground">↔</span>
                      <span>Sandhya, Sham</span>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
