import { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Search, RefreshCw } from "lucide-react";

interface TitleSubmissionFormProps {
  onSubmit: (title: string) => void;
  isLoading?: boolean;
}

export function TitleSubmissionForm({
  onSubmit,
  isLoading = false,
}: TitleSubmissionFormProps) {
  const [title, setTitle] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onSubmit(title);
    }
  };

  const handleClear = () => {
    setTitle("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title" className="text-base">
          Enter Proposed Title
        </Label>
        <div className="flex gap-2">
          <Input
            id="title"
            type="text"
            placeholder="e.g., The Daily Tribune"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 h-12 text-base"
            disabled={isLoading}
          />
          <Button
            type="submit"
            size="lg"
            disabled={!title.trim() || isLoading}
            className="h-12 px-6"
          >
            {isLoading ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Verify
              </>
            )}
          </Button>
        </div>
      </div>
      {title && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleClear}
          className="w-full"
        >
          Clear
        </Button>
      )}
    </form>
  );
}
