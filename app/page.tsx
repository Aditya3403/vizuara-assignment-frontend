"use client";

import { useState, DragEvent } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function PipelineBuilder() {
  const steps = ["File Upload","Preview", "Preprocessing", "Train-Test Split", "Model Training", "Results"];

  const [currentStep, setCurrentStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [standardize, setStandardize] = useState(false);
  const [normalize, setNormalize] = useState(false);
  const [split, setSplit] = useState(50);
  const [model, setModel] = useState("logistic");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [datasetInfo, setDatasetInfo] = useState<any>(null);
  const [splitInfo, setSplitInfo] = useState<any>(null);
  const [metrics, setMetrics] = useState<any>(null);
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  const metricInfo = {
  Accuracy: "Overall percentage of correct predictions.",
  Error: "Percentage of wrong predictions (100 − Accuracy).",
  Precision: "Out of predicted positives, how many were actually correct.",
  Recall: "Out of actual positives, how many were correctly identified.",
  "F1 Score": "Balanced score combining Precision and Recall."
};

  const nextStep = () => currentStep < steps.length - 1 && setCurrentStep(currentStep + 1);
  const prevStep = () => currentStep > 0 && setCurrentStep(currentStep - 1);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const nextStepHandler = async () => {
    try {
      if (currentStep === 0) {
        if (!file) return alert("Please upload a file first");

        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(`${BACKEND_URL}/api/upload`, {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        setDatasetInfo(data);
        nextStep();
        return;
      }

      if (currentStep === 1) {
        nextStep();
        return;
      }

      if (currentStep === 2) {
        await fetch(
          `${BACKEND_URL}/api/preprocess?standardize=${standardize}&normalize=${normalize}`,
          { method: "POST" }
        );
      }

      if (currentStep === 3) {
        if (split == 0) return alert("Choose value greater than 0 for training the model");
        const res = await fetch(
          `${BACKEND_URL}/api/split?split_ratio=${split}`,
          { method: "POST" }
        );
        const data = await res.json();
        setSplitInfo(data);
      }

    if (currentStep === 4) {
        const res = await fetch(
          `${BACKEND_URL}/api/train?model=${model}`,
          { method: "POST" }
        );

        const data = await res.json();

        if (data.error) {
          alert(data.error);
          return;
        }

        setAccuracy(data.accuracy);
        setMetrics(data);
      }

      nextStep();
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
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

          <div className="w-full grid grid-cols-6 relative z-10 gap-x-5">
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
        <div className="min-h-[400px] text-center flex flex-col">

            {/* STEP 1: FILE UPLOAD */}
            {currentStep === 0 && (
              <div>
                <h2 className="text-3xl font-bold mb-4">Upload Dataset</h2>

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
                  <label className="cursor-pointer inline-block bg-gray-200 px-4 py-2 rounded-md border border-gray-400 text-sm">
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

            {currentStep === 1 && datasetInfo && (
            <div className="flex flex-col">
              <h2 className="text-3xl font-bold mb-6">Dataset Preview</h2>

              <div className="flex flex-col gap-6">

                <div className="flex items-center justify-center gap-8 border-2 border-gray-300 border-dashed rounded-lg bg-gray-50 p-4 w-full text-lg">
                  <p><b>Rows:</b> {datasetInfo.rows}</p>
                  <p><b>Columns:</b> {datasetInfo.columns}</p>
                </div>

                <div className="p-4 border border-gray-300 rounded-lg flex flex-col items-center">
                  <span className="mb-4 text-lg font-bold">Column Names</span>

                  {datasetInfo.preview && (
                    <table className="border border-gray-300 w-full text-sm">
                      <thead>
                        <tr>
                          {datasetInfo.column_names.map((col: string) => (
                            <th
                              key={col}
                              className="border border-gray-300 px-3 py-2 bg-gray-200"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                    </table>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* STEP 2: PREPROCESSING */}
          {currentStep === 2 && (
            <div className="flex flex-col items-center justify-center">
              <h2 className="text-3xl font-bold mb-4">Data Preprocessing</h2>
              <div className="w-full flex items-center justify-center space-x-4">

                <div
                  className="flex items-center gap-3 cursor-pointer border border-gray-200 rounded-md p-6"
                  onClick={() => setStandardize(!standardize)}
                >
                  <div
                    className={`w-6 h-6 border rounded-md flex items-center justify-center text-sm font-bold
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
                    className={`w-6 h-6 border rounded-md flex items-center justify-center text-sm font-bold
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
          {currentStep === 3 && (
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
              
              {splitInfo && (
                
                <div className="w-full flex flex-col items-center justify-center border-2 border-gray-300 border-dashed rounded-lg bg-gray-50 mt-6 p-4 rounded-md">
                  <span className="mb-4 text-2xl font-bold">Dataset Split</span>
                  <div className="flex items-center justify-center gap-5 text-xl text-gray-700 ">
                    <p>Training Samples: {splitInfo.train_samples}</p>
                    <p>Testing Samples: {splitInfo.test_samples}</p>
                  </div>
                  {splitInfo.converted_target === "yes" && (
                    <p className="mt-2 text-green-600">
                      Target was continuous → auto converted to classification ✅
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 4: MODEL SELECTION */}
          {currentStep === 4 && (
            <div className="flex flex-col items-center justify-start">
              <h2 className="text-3xl font-bold mb-6">Model Selection & Training</h2>

              <div className="w-full flex items-center justify-center space-x-4">

                <div
                  className="flex items-center gap-4 cursor-pointer border border-gray-200 rounded-md p-6"
                  onClick={() => setModel("logistic")}
                >
                  <div
                    className={`w-6 h-6 border-2 rounded-md flex items-center justify-center text-xl font-bold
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
                    className={`w-6 h-6 border-2 rounded-md flex items-center justify-center text-xl font-bold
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
          {currentStep === 5 && (
          <div className="text-center">
           <div className="flex items-center justify-center gap-2 mb-4">
              <h2 className="text-3xl font-bold">Model Results</h2>

              {/* ℹ INFO TOOLTIP */}
              <div className="relative group cursor-pointer">
                <span className="w-5 h-5 flex items-center justify-center rounded-full border border-gray-400 text-xs font-bold text-gray-600">
                  i
                </span>

                <div className="absolute hidden group-hover:block top-8 left-1/2 -translate-x-1/2 w-72 bg-gray-100 text-left text-black text-xs rounded-lg p-3 shadow-lg z-50">
                  <p className="text-center font-semibold mb-2">Metric Definitions</p>
                  <ul className="space-y-1">
                    {Object.entries(metricInfo).map(([key, value]) => (
                      <li key={key}>
                        <b>{key}:</b> {value}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {accuracy !== null && (
              <>
                <div className="border border-gray-300 rounded-lg bg-gray-50 p-6 rounded-xl mb-2">
                  <p className="text-lg font-light">Training Completed!</p>
                  <p className="mt-2 text-4xl font-bold">Accuracy: {accuracy}%</p>
                </div>

                <div className="flex items-center justify-center border border-gray-300 rounded-lg w-full h-[360px] p-6">

                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: "Accuracy", value: accuracy },
                        { name: "Error", value: 100 - accuracy },
                        { name: "Precision", value: metrics?.precision },
                        { name: "Recall", value: metrics?.recall },
                        { name: "F1 Score", value: metrics?.f1_score },
                      ]}
                      barCategoryGap="25%"
                    >
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      
                      <Bar dataKey="value" barSize={50}>
                        <Cell fill="#000000" />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>

                </div>


              </>
            )}
          </div>
        )}

        </div>

        <div className="flex justify-between p-4 mt-4 border-t border-gray-300">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className="px-5 py-2 rounded-lg border border-gray-300 disabled:opacity-40"
          >
            Back
          </button>

          {currentStep < steps.length - 1 && (
            <button
              onClick={nextStepHandler}
              className="px-5 py-2 rounded-lg bg-black text-white"
            >
              {currentStep === 2
                ? "Start Preprocessing"
                : currentStep === 3
                ? "Split Dataset"
                : "Next"}
            </button>
          )}
        </div>


      </div>
    </div>
  );
}