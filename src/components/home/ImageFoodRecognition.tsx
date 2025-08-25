import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { analyzeImage } from '@/services/vision';
import { useIsMobile } from '@/hooks/use-mobile';

interface DetectedFood {
  name: string;
  confidence: number;
  estimated_calories: number;
  estimated_portion: string;
  macros: {
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
}

interface ImageFoodRecognitionProps {
  onFoodDetected: (foods: DetectedFood[]) => void;
  isLoading: boolean;
}

export function ImageFoodRecognition({ onFoodDetected, isLoading }: ImageFoodRecognitionProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();
  const isDemo = !import.meta.env.VITE_OPENAI_API_KEY;

  useEffect(() => {
    // Cleanup function to stop camera when component unmounts
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      // Use different constraints for mobile vs desktop
      const constraints = {
        video: isMobile 
          ? { facingMode: { exact: "environment" } } // Force rear camera on mobile
          : { facingMode: "environment" } // Prefer rear camera but allow fallback
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraActive(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      
      // If exact environment mode fails on mobile, try without "exact" constraint
      if (isMobile && error instanceof DOMException && error.name === 'OverconstrainedError') {
        try {
          const fallbackStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" }
          });
          
          if (videoRef.current) {
            videoRef.current.srcObject = fallbackStream;
            streamRef.current = fallbackStream;
            setIsCameraActive(true);
            return;
          }
        } catch (fallbackError) {
          console.error('Fallback camera access failed:', fallbackError);
        }
      }
      
      toast({
        title: "Camera Error",
        description: "Could not access camera. Please check permissions or try uploading a photo instead.",
        variant: "destructive"
      });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setIsCameraActive(false);
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current) return;

    try {
      // Create a canvas to capture the frame
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error("Could not get canvas context");
      }

      // Draw the current frame
      ctx.drawImage(videoRef.current, 0, 0);

      // Convert to file
      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], "captured-photo.jpg", { type: "image/jpeg" });
          await handleImage(file);
          stopCamera();
        } else {
          throw new Error("Failed to create image blob");
        }
      }, 'image/jpeg', 0.8);
    } catch (error) {
      console.error('Error capturing photo:', error);
      toast({
        title: "Capture Error",
        description: "Failed to capture photo. Please try again or upload an image instead.",
        variant: "destructive"
      });
    }
  };

  const handleImage = async (file: File) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file (JPEG, PNG, etc.)",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 10MB)
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_SIZE) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 10MB",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsProcessing(true);
      
      // Show preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Show loading state
      toast({
        title: "Analyzing image",
        description: "Please wait while we process your food image...",
      });

      // Analyze the image
      console.log("Starting image analysis...", file.type, file.size);
      const detectedFoods = await analyzeImage(file);
      console.log("Analysis complete, detected foods:", detectedFoods);
      
      if (!detectedFoods || detectedFoods.length === 0) {
        toast({
          title: "No food detected",
          description: "We couldn't identify any food in this image. Please try another photo.",
          variant: "destructive",
        });
        return;
      }

      // Call the callback with detected foods
      onFoodDetected(detectedFoods);
      
      toast({
        title: "Food detected!",
        description: `We've identified ${detectedFoods.length} item${detectedFoods.length > 1 ? 's' : ''} in your image.`,
      });
    } catch (error) {
      console.error('Error processing image:', error);
      
      let errorMessage = "There was a problem analyzing your food image.";
      
      if (error instanceof Error) {
        console.error('Detailed error:', error.message);
        
        if (error.message.includes('network') || error.message.includes('Network')) {
          errorMessage = "Network error. Please check your internet connection and try again.";
        } else if (error.message.includes('OpenAI API Error: 401')) {
          errorMessage = "Invalid API key. Please check your OpenAI API key configuration.";
        } else if (error.message.includes('OpenAI API Error: 429')) {
          errorMessage = "Rate limit exceeded. Please try again in a few moments.";
        } else if (error.message.includes('OpenAI API Error')) {
          errorMessage = "Error connecting to the image analysis service. Please try again later.";
        }
      }
      
      toast({
        title: "Error analyzing image",
        description: errorMessage,
        variant: "destructive",
      });
      
      // Don't clear preview on error to allow retrying
      // setImagePreview(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImage(file);
    }
    // Reset the input so the same file can be selected again
    event.target.value = '';
  };

  const resetImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {isDemo && (
        <div className="text-sm p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-md text-yellow-800 dark:text-yellow-200">
          Running in demo mode. Food detection will use simulated data.
        </div>
      )}
      
      <Input
        type="file"
        accept="image/*"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileUpload}
        aria-label="Upload food image"
      />
      
      <div className="flex flex-col items-center gap-4">
        {isCameraActive ? (
          <div className="relative w-full max-w-md aspect-video rounded-lg overflow-hidden bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
              <Button
                onClick={capturePhoto}
                disabled={isLoading || isProcessing}
                variant="default"
                size="lg"
                className="rounded-full w-12 h-12 p-0"
              >
                <Camera className="h-6 w-6" />
              </Button>
            </div>
          </div>
        ) : imagePreview ? (
          <div className="relative w-full max-w-md aspect-video rounded-lg overflow-hidden">
            <img 
              src={imagePreview} 
              alt="Food preview" 
              className="w-full h-full object-cover"
            />
            {(isLoading || isProcessing) && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-white" />
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              className="absolute top-2 right-2"
              onClick={resetImage}
              disabled={isLoading || isProcessing}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div 
            className="w-full max-w-md aspect-video bg-muted rounded-lg flex items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="text-center">
              <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Click to upload a food image</p>
            </div>
          </div>
        )}
        
        <div className="flex gap-2">
          {!isCameraActive ? (
            <>
              <Button
                onClick={startCamera}
                disabled={isLoading || isProcessing}
                className="gap-2"
              >
                {isLoading || isProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
                Take Photo
              </Button>
              
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading || isProcessing}
                className="gap-2"
              >
                <Upload className="h-4 w-4" />
                Upload Image
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              onClick={stopCamera}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Reset Camera
            </Button>
          )}
        </div>
      </div>
    </div>
  );
} 