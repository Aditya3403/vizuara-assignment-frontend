"use client";

import { useState, DragEvent } from "react";

export default function PipelineBuilder() {
  const steps = ["File Upload", "Preprocessing", "Train-Test Split", "Model Training", "Results"];

  const [currentStep, setCurrentStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [standardize, setStandardize] = useState(false);
  const [normalize, setNormalize] = useState(false);
  const [split, setSplit] = useState(80);
  const [model, setModel] = useState("logistic");
  const [accuracy, setAccuracy] = useState<number | null>(null);

  const nextStep = () => currentStep < steps.length - 1 && setCurrentStep(currentStep + 1);
  const prevStep = () => currentStep > 0 && setCurrentStep(currentStep - 1);

  const trainModel = () => {
    const randomAccuracy = Math.floor(80 + Math.random() * 15);
    setAccuracy(randomAccuracy);
    nextStep();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4">

      {/* Step Indicator */}
      <div className="max-w-10xl flex justify-center mb-10">
        <div className="relative w-full">

          <div className="absolute top-4 left-8 right-8 h-[3px] bg-gray-300"></div>

          <div
            className="absolute top-4 left-12 h-[3px] bg-black transition-all duration-300"
            style={{
              width: `${(currentStep / (steps.length)) * 100}%`,
            }}
          ></div>

          <div className="w-full grid grid-cols-5 relative z-10 gap-x-5">
            {steps.map((step, index) => (
              <div key={index} className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 flex items-center justify-center rounded-full text-sm font-bold mb-2 ${
                    index <= currentStep
                      ? "bg-black text-white"
                      : "bg-gray-300 text-gray-700"
                  }`}
                >
                  {index + 1}
                </div>
                <p
                  className={`text-sm ${
                    index <= currentStep ? "text-black" : "text-gray-400"
                  }`}
                >
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>


      <div className="w-full max-w-4xl bg-white rounded-2xl p-14">
        <div className="min-h-[300px] text-center flex flex-col">

          {/* STEP 1: FILE UPLOAD */}
          {currentStep === 0 && (
            <div>
              <h2 className="flex flex-col items-center justify-center text-center text-3xl font-bold mb-4">Upload Dataset</h2>

              <div
                className={`flex flex-col items-center justify-center h-[200px] border-2 border-dashed rounded-lg p-8 text-center transition
                ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-400 bg-gray-100"}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <label className="cursor-pointer inline-block bg-gray-200 px-4 py-2 rounded-md border text-sm">
                  CHOOSE FILES
                  <input
                    type="file"
                    accept=".csv,.xlsx"
                    className="hidden"
                    onChange={(e) => e.target.files && setFile(e.target.files[0])}
                  />
                </label>

                <p className="mt-2 text-gray-700 text-sm">{file ? file.name : "No file chosen"}</p>
                <p className="mt-2 text-gray-500 text-sm">or drop files here</p>
              </div>
            </div>
          )}

          {/* STEP 2: PREPROCESSING */}
          {currentStep === 1 && (
            <div className="flex flex-col items-center justify-center">
              <h2 className="text-3xl font-bold mb-4">Data Preprocessing</h2>
              <div className="w-full flex items-center justify-center space-x-4">

                <div
                  className="flex items-center gap-3 cursor-pointer border border-gray-200 rounded-md p-6"
                  onClick={() => setStandardize(!standardize)}
                >
                  <div
                    className={`w-8 h-8 border rounded-md flex items-center justify-center text-sm font-bold
                    ${standardize ? "bg-black border-black text-white" : "bg-white border-gray-400"}`}
                  >
                    {standardize && "✓"}
                  </div>
                  <span className="text-lg">Apply Standardization</span>
                </div>

                <div
                  className="flex items-center gap-3 cursor-pointer border border-gray-200 rounded-md p-6"
                  onClick={() => setNormalize(!normalize)}
                >
                  <div
                    className={`w-8 h-8 border rounded-md flex items-center justify-center text-sm font-bold
                    ${normalize ? "bg-black border-black text-white" : "bg-white border-gray-400"}`}
                  >
                    {normalize && "✓"}
                  </div>
                  <span className="text-lg">Apply Normalization</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: TRAIN TEST SPLIT */}
          {currentStep === 2 && (
            <div className="flex flex-col items-center justify-center">
              <h2 className="text-3xl font-bold mb-6">Train-Test Split</h2>

              <p className="text-xl mb-6 font-light">
                Train: {split}% | Test: {100 - split}%
              </p>

              <input
                type="range"
                min="0"
                max="100"
                value={split}
                onChange={(e) => setSplit(Number(e.target.value))}
                className="w-full max-w-xl accent-black"
              />
            </div>
          )}


          {/* STEP 4: MODEL SELECTION */}
          {currentStep === 3 && (
            <div className="flex flex-col items-center justify-start">
              <h2 className="text-3xl font-bold mb-6">Model Selection & Training</h2>

              <div className="w-full flex items-center justify-center space-x-4">

                <div
                  className="flex items-center gap-4 cursor-pointer border border-gray-200 rounded-md p-6"
                  onClick={() => setModel("logistic")}
                >
                  <div
                    className={`w-8 h-8 border-2 rounded-md flex items-center justify-center text-xl font-bold
                    ${model === "logistic" ? "bg-black border-black text-white" : "bg-white border-gray-400"}`}
                  >
                    {model === "logistic" && "✓"}
                  </div>

                  <span className="text-lg">Logistic Regression</span>
                </div>

                <div
                  className="flex items-center gap-4 cursor-pointer border border-gray-200 rounded-md p-6"
                  onClick={() => setModel("tree")}
                >
                  <div
                    className={`w-8 h-8 border-2 rounded-md flex items-center justify-center text-xl font-bold
                    ${model === "tree" ? "bg-black border-black text-white" : "bg-white border-gray-400"}`}
                  >
                    {model === "tree" && "✓"}
                  </div>

                  <span className="text-lg">Decision Tree Classifier</span>
                </div>

              </div>
            </div>
          )}

          {/* STEP 5: RESULTS */}
          {currentStep === 4 && (
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-4">Model Results</h2>

              {accuracy !== null && (
                <div className="bg-gray-100 p-6 rounded-xl">
                  <p className="text-lg font-semibold">Training Completed ✅</p>
                  <p className="mt-2 text-2xl font-bold">Accuracy: {accuracy}%</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className="px-5 py-2 rounded-lg border disabled:opacity-40"
          >
            Back
          </button>

          {currentStep < steps.length - 1 && (
            <button
              onClick={nextStep}
              className="px-5 py-2 rounded-lg bg-black text-white"
            >
              {currentStep === 1
                ? "Start Preprocessing"
                : currentStep === 3
                ? "Train Model"
                : "Next"}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}