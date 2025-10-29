"use client";

import PDFViewer, { PDFViewerHandle } from "@/components/PDFViewer";
import VersionHistory from "@/components/VersionHistory";
import UploadButton from "@/components/uploadButton";
import { useState, useRef, useEffect } from "react";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

interface Version {
  id: string;
  versionNumber: number;
  timestamp: string;
  message: string;
  documentURL: string;
  data: any;
}

export default function Home() {
  const [documentURL, setDocumentURL] = useState(
    "https://www.nutrient.io/downloads/nutrient-web-demo.pdf"
  );
  const pdfViewerRef = useRef<PDFViewerHandle>(null);
  const [versions, setVersions] = useState<Version[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("versions");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [compareMode, setCompareMode] = useState(false);
  const [diffData, setDiffData] = useState<any>(null);

  useEffect(() => {
    localStorage.setItem("versions", JSON.stringify(versions));
  }, [versions]);

  const commit = async () => {
    if (!pdfViewerRef.current) return;

    const data = await pdfViewerRef.current.exportInstantJSON();

    const v: Version = {
      id: crypto.randomUUID(),
      versionNumber: versions.length + 1,
      timestamp: new Date().toISOString(),
      message: `V${versions.length + 1}`,
      documentURL,
      data,
    };

    setVersions([...versions, v]);
  };

  const loadVersion = async (v: Version) => {
    if (pdfViewerRef.current) {
      await pdfViewerRef.current.loadWithAnnotations(v.documentURL, v.data);
    }
  };

  const handleCompare = (v1: Version, v2: Version) => {
    const diff = calculateDiff(v1, v2);
    setDiffData(diff);
  }; 

  const calculateDiff = (v1: Version, v2: Version) => {
    const annotations1 = v1.data?.annotations || [];
    const annotations2 = v2.data?.annotations || [];

    const added = annotations2.filter(
      (a2) => !annotations1.find((a1) => a1.id === a2.id)
    );

    const removed = annotations1.filter(
      (a1) => !annotations2.find((a2) => a2.id === a1.id)
    );

    return {
      v1: v1.message,
      v2: v2.message,
      added,
      removed,
    };
  };

  const exportAnnotatedPDF = async () => {
    if (!documentURL) return;

    const existingPdfBytes = await fetch(documentURL).then((res) =>
      res.arrayBuffer()
    );
    const pdfDoc = await PDFDocument.load(existingPdfBytes);

    const changelogPage = pdfDoc.insertPage(0, [612, 792]);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    changelogPage.drawText("Version History", {
      x: 50,
      y: 742,
      size: 24,
      font: boldFont,
    });

    let yPos = 700;
    versions.forEach((v) => {
      changelogPage.drawText(
        `${v.message} - ${new Date(v.timestamp).toLocaleString()}`,
        {
          x: 50,
          y: yPos,
          size: 12,
          font: font,
        }
      );
      changelogPage.drawText(
        `  Annotations: ${v.data?.annotations?.length || 0}`,
        {
          x: 70,
          y: yPos - 15,
          size: 10,
          font: font,
          color: rgb(0.5, 0.5, 0.5),
        }
      );
      yPos -= 40;
    });

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "annotated-document.pdf";
    a.click();
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen gap-4 p-8 bg-zinc-50 font-sans dark:bg-black overflow-auto">
      <div className="flex flex-col gap-4 flex-1 min-w-0">
        <div className="flex gap-2 flex-wrap">
          <UploadButton onFileSelect={setDocumentURL} />
          <button
            onClick={commit}
            className="px-4 py-2 bg-blue-600 text-white rounded whitespace-nowrap"
          >
            Commit
          </button>
          <button
            onClick={() => setCompareMode(!compareMode)}
            className={`px-4 py-2 rounded whitespace-nowrap ${
              compareMode ? "bg-orange-600" : "bg-gray-600"
            } text-white`}
          >
            {compareMode ? "Exit Compare" : "Compare Mode"}
          </button>
          <button
            onClick={exportAnnotatedPDF}
            className="px-4 py-2 bg-green-600 text-white rounded whitespace-nowrap"
          >
            Export PDF
          </button>
        </div>
        <div className="flex-1" style={{ minHeight: 400 }}>
          <PDFViewer ref={pdfViewerRef} document={documentURL} />
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full lg:w-80 shrink-0">
        <div className="overflow-y-auto overflow-x-auto max-h-96 lg:max-h-[calc(100vh-4rem)]">
          <VersionHistory
            versions={versions}
            onSelectVersion={loadVersion}
            compareMode={compareMode}
            onCompare={handleCompare}
          />
        </div>

        {diffData && (
          <div className="bg-white dark:bg-zinc-900 p-4 rounded overflow-y-auto max-h-96 min-w-max lg:min-w-0">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold dark:text-white">
                Diff: {diffData.v1} → {diffData.v2}
              </h3>
              <button
                onClick={() => setDiffData(null)}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Close
              </button>
            </div>

            {diffData.added.length > 0 && (
              <div className="mb-4">
                <h4 className="text-green-600 font-semibold mb-2">
                  Added ({diffData.added.length})
                </h4>
                {diffData.added.map((ann: any) => (
                  <div
                    key={ann.id}
                    className="text-sm bg-green-50 dark:bg-green-900/20 p-2 mb-2 rounded"
                  >
                    <div className="font-medium">
                      {ann.type.replace("pspdfkit/", "")}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Page {ann.pageIndex + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {diffData.removed.length > 0 && (
              <div>
                <h4 className="text-red-600 font-semibold mb-2">
                  Removed ({diffData.removed.length})
                </h4>
                {diffData.removed.map((ann: any) => (
                  <div
                    key={ann.id}
                    className="text-sm bg-red-50 dark:bg-red-900/20 p-2 mb-2 rounded"
                  >
                    <div className="font-medium">
                      {ann.type.replace("pspdfkit/", "")}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Page {ann.pageIndex + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
