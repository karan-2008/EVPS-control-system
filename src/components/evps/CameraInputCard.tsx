import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Camera, Upload, Loader2 } from "lucide-react";

interface CameraInputCardProps {
  imagePreview: string | null;
  onImageUpload: (file: File) => void;
  isAnalyzing: boolean;
}

export function CameraInputCard({ imagePreview, onImageUpload, isAnalyzing }: CameraInputCardProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  return (
    <Card className="glass-card card-3d border-0">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-display font-semibold tracking-wide flex items-center gap-3 text-foreground">
          <div className="p-2 rounded-lg bg-primary/20">
            <Camera className="w-5 h-5 text-primary" />
          </div>
          Traffic Camera
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            id="camera-upload"
            disabled={isAnalyzing}
          />
          <label
            htmlFor="camera-upload"
            className={`upload-zone flex flex-col items-center justify-center gap-3 cursor-pointer min-h-[120px] ${
              isAnalyzing ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <div className="p-4 rounded-full bg-primary/10 border border-primary/30">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-foreground font-body">
                Upload Traffic Snapshot
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Click or drag image here
              </p>
            </div>
          </label>
        </div>
        
        {imagePreview && (
          <div className="relative mt-4 rounded-xl overflow-hidden border border-border/50">
            <img
              src={imagePreview}
              alt="Traffic camera snapshot"
              className="w-full h-48 object-cover"
            />
            
            {isAnalyzing && (
              <div className="analyzing-overlay rounded-xl">
                <div className="text-center">
                  <div className="relative">
                    <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
                    <div className="scanner-line" />
                  </div>
                  <p className="text-sm font-display font-semibold text-primary mt-4 tracking-wider">
                    ANALYZING...
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    AI Vision Processing
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center">
          Simulated camera input for emergency vehicle detection
        </p>
      </CardContent>
    </Card>
  );
}
