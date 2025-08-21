import { ImageDown } from 'lucide-react';
import * as React from 'react';
import { useState, useRef, useEffect } from 'react';

// Helper function to convert base64
const fileToGenerativePart = (base64: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64.split(',')[1],
      mimeType
    },
  };
};

const LoadingSpinner: React.FC = () => (
    <div className="flex flex-col items-center justify-center space-y-6 p-8">
        <div className="relative">
            <svg className="animate-spin h-16 w-16 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <div className="absolute inset-0 rounded-full bg-cyan-400/20 animate-pulse"></div>
        </div>
        <div className="text-center space-y-2">
            <p className="text-xl font-semibold text-white">AI is analyzing your report...</p>
            <p className="text-sm text-slate-400">This may take a few moments</p>
        </div>
        <div className="flex space-x-1">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
    </div>
);


interface AnalysisPageProps {
  onBack: () => void;
}

const AnalysisPage: React.FC<AnalysisPageProps> = ({ onBack }) => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, JPEG, WEBP)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError('File size too large. Please select an image under 10MB.');
      return;
    }

    setError(null);
    setUploadedFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setUploadedImage(result);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleRemoveFile = () => {
    setUploadedImage(null);
    setUploadedFile(null);
    setAnalysisResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedImage || !uploadedFile) return;

    setIsLoading(true);
    setError(null);

    try {
      const ai = new GPT5API({ apiKey: process.env.API_KEY as string });
      const imagePart = fileToGenerativePart(uploadedImage, uploadedFile.type);
      const prompt = `Analyze this image of a DNA report. Extract key genetic markers related to fitness, nutrition, and wellness. Provide a summary of findings and actionable recommendations for a personalized workout and diet plan. Structure the response with clear headings for 'Key Findings', 'Workout Recommendations', and 'Nutrition Recommendations'.`;

      const response = await ai.models.generateContent({
        model: 'Gpt-5',
        contents: { parts: [ {text: prompt}, imagePart ] },
      });

      setAnalysisResult(response.text);

    } catch (err) {
      console.error("Error analyzing report:", err);
      setError("Failed to analyze the report. Please try again with a clearer image.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return <LoadingSpinner />;
    }
    if (analysisResult) {
      return (
        <div className="animate-fadeInUp w-full max-w-5xl mx-auto space-y-8">
            <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-cyan-400 to-fuchsia-500 rounded-full mb-4">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h3 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">Your Personalized Plan</h3>
                <p className="text-slate-400 text-lg">Based on your genetic analysis, here's your custom fitness and nutrition roadmap</p>
            </div>
            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-xl p-8 rounded-2xl border border-slate-700/50 shadow-2xl">
                <div className="prose prose-invert prose-cyan max-w-none text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[70vh] overflow-y-auto custom-scrollbar">
                    {analysisResult}
                </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button onClick={handleRemoveFile} className="bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-slate-900 font-bold py-4 px-8 rounded-xl shadow-lg shadow-cyan-500/30 transition-all duration-300 transform hover:scale-105 text-lg">
                    <span className="flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Analyze Another Report
                    </span>
                </button>
            </div>
        </div>
      );
    }
    return (
        <div className="w-full max-w-3xl mx-auto flex flex-col items-center space-y-8">
            {/* File Upload Area */}
            <div
                className={`relative w-full aspect-[4/3] rounded-2xl overflow-hidden border-2 border-dashed transition-all duration-300 bg-gradient-to-br from-slate-900/70 to-slate-800/70 shadow-2xl backdrop-blur-lg ${
                    isDragOver
                        ? 'border-cyan-400 bg-cyan-400/20'
                        : uploadedImage
                            ? 'border-green-400/50'
                            : 'border-cyan-400/40 hover:border-cyan-400/60'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !uploadedImage && fileInputRef.current?.click()}
            >
                {uploadedImage ? (
                    <>
                        <img src={uploadedImage} alt="Uploaded DNA Report" className="w-full h-full object-contain" />
                        <div className="absolute top-4 right-4 bg-green-500/90 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            File Uploaded
                        </div>
                        <div className="absolute top-4 left-4 bg-slate-900/80 text-white px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm">
                            {uploadedFile?.name}
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full p-8 cursor-pointer">
                        <div className="flex flex-col items-center space-y-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-cyan-400/20 to-emerald-400/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-cyan-400/30">
                                <svg className="w-8 h-8 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                </svg>
                            </div>
                            <div className="text-center space-y-2">
                                <h3 className="text-lg font-semibold text-white drop-shadow-md">Upload your DNA Report</h3>
                                <p className="text-slate-200 text-sm drop-shadow-sm">
                                    {isDragOver ? 'Drop your file here' : 'Drag and drop your file here, or click to browse'}
                                </p>
                                <p className="text-xs text-slate-300 bg-slate-900/40 px-3 py-1 rounded-full backdrop-blur-sm">
                                    Supports PNG, JPG, JPEG, WEBP (max 10MB)
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    className="hidden"
                />
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 w-full text-center">
                    <p className="text-red-400 font-medium">{error}</p>
                </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                {uploadedImage ? (
                    <>
                        <button
                            onClick={handleRemoveFile}
                            className="bg-slate-600/80 hover:bg-slate-500/80 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2 backdrop-blur-sm"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Remove File
                        </button>
                        <button
                            onClick={handleAnalyze}
                            disabled={isLoading}
                            className="bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 disabled:from-slate-500 disabled:to-slate-400 text-slate-900 font-bold py-4 px-8 rounded-xl shadow-lg shadow-cyan-500/30 transition-all duration-300 transform hover:scale-105 text-lg flex items-center justify-center gap-2 disabled:cursor-not-allowed"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                            {isLoading ? 'Analyzing...' : 'Analyze Report'}
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-slate-900 font-bold py-4 px-12 rounded-xl shadow-lg shadow-cyan-500/30 transition-all duration-300 transform hover:scale-105 text-lg flex items-center justify-center gap-3"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        Browse Files
                    </button>
                )}
            </div>
        </div>
    );
  };
  
  return (
    <section className="relative py-10 md:py-16 overflow-hidden">
        {/* Cinematic Background Video - Full screen without overlays */}
        <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
        >
            <source src="https://videos.pexels.com/video-files/25786069/11909269_640_360_25fps.mp4" type="video/mp4" />
            Your browser does not support the video tag.
        </video>

        {/* Subtle dark overlay for text readability */}
        <div className="absolute inset-0 bg-slate-900/40 z-10"></div>

        <div className="relative z-20 container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center">
               
                <div className="space-y-6 mb-12">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-800/50 rounded-full mb-6 border border-slate-600/30">
                       <ImageDown size={50} className="text-slate-300" />
                    </div>
                    <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4 drop-shadow-lg">Upload Your DNA Report</h2>
                    <div className="max-w-2xl mx-auto space-y-4">
                        <p className="text-xl text-slate-200 leading-relaxed drop-shadow-md">
                            Upload your genetic report to receive personalized fitness and nutrition recommendations powered by AI.
                        </p>
                        <div className="flex items-center justify-center gap-6 text-sm text-slate-300">
                            <div className="flex items-center gap-2 bg-slate-900/30 px-3 py-1 rounded-full backdrop-blur-sm">
                                <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                Secure & Private
                            </div>
                            <div className="flex items-center gap-2 bg-slate-900/30 px-3 py-1 rounded-full backdrop-blur-sm">
                                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                AI-Powered Analysis
                            </div>
                            <div className="flex items-center gap-2 bg-slate-900/30 px-3 py-1 rounded-full backdrop-blur-sm">
                                <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Instant Results
                            </div>
                        </div>
                    </div>
                </div>
                {renderContent()}
            </div>
        </div>
    </section>
  );
};

export default AnalysisPage;
