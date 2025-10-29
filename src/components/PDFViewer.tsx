"use client";

import { useEffect, useRef, forwardRef, useImperativeHandle } from "react";

declare global {
  interface Window {
    NutrientViewer?: {
      load: (config: {
        container: HTMLElement;
        document: string;
        baseUrl: string;
        instantJSON?: any;
      }) => Promise<NutrientViewerInstance>;
      unload: (container: HTMLElement) => void;
    };
  }
}

interface NutrientViewerInstance {
  exportInstantJSON: () => Promise<any>;
  [key: string]: any;
}

interface PDFViewerProps {
  document: string;
}

export interface PDFViewerHandle {
  exportInstantJSON: () => Promise<any>;
  loadWithAnnotations: (docUrl: string, instantJSON: any) => Promise<void>;
}

const PDFViewer = forwardRef<PDFViewerHandle, PDFViewerProps>(
  ({ document }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const instanceRef = useRef<NutrientViewerInstance | null>(null);

    useImperativeHandle(ref, () => ({
      exportInstantJSON: async () => {
        if (instanceRef.current) {
          return await instanceRef.current.exportInstantJSON();
        }
        return null;
      },
      loadWithAnnotations: async (docUrl: string, instantJSON: any) => {
        const container = containerRef.current;
        if (!container || !window.NutrientViewer) return;
        
        if (instanceRef.current) {
          window.NutrientViewer.unload(container);
        }
        
        instanceRef.current = await window.NutrientViewer.load({
          container,
          document: docUrl,
          baseUrl: "https://cdn.cloud.pspdfkit.com/pspdfkit-web@1.8.0/",
          instantJSON: instantJSON
        });
      }
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const loadPDF = async () => {
        if (typeof window !== "undefined" && window.NutrientViewer) {
          instanceRef.current = await window.NutrientViewer.load({
            container,
            document,
            baseUrl: "https://cdn.cloud.pspdfkit.com/pspdfkit-web@1.8.0/",
          });
        }
      };

      loadPDF();

      return () => {
        if (window.NutrientViewer && container) {
          window.NutrientViewer.unload(container);
          instanceRef.current = null;
        }
      };
    }, [document]);

    return (
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
    );
  }
);

PDFViewer.displayName = "PDFViewer";

export default PDFViewer;