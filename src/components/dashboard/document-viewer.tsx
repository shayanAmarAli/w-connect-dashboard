"use client";

import { useRef, useState } from "react";
import { AddCircleIcon, ChevronLeftIcon, ChevronRightIcon, DescriptionIcon, DownloadIcon, OpenInNewIcon, PrintIcon, RefreshIcon, RemoveCircleOutlineIcon } from "../icons";
import { OpenFileButton } from "./matter-ui";
import { Card } from "./ui";

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2];

// Viewer frame with working zoom, fullscreen, rotate and print around the file. `file` adds the Download button (a fresh
// presigned link per click).
// shortcut: Print prints the whole browser page and there is one page; a real PDF viewer would page and print the file.
export function DocumentViewer({ file, children }: { file?: { matterId: string; documentId: string }; children: React.ReactNode }) {
  const [zoom, setZoom] = useState(2); // index into ZOOMS: 100%
  const frame = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [turns, setTurns] = useState(0); // quarter turns clockwise
  const [fit, setFit] = useState(1); // shrinks a sideways portrait page to the frame's width
  const rotate = () => {
    if (page.current) setFit(Math.min(1, page.current.offsetWidth / page.current.offsetHeight));
    setTurns(turns + 1);
  };
  const round = "flex size-8 items-center justify-center rounded-full text-ink hover:bg-mint disabled:opacity-40";
  const bar = "flex size-9 items-center justify-center rounded-full text-white hover:bg-white/10 disabled:opacity-40";

  return (
    <div id="document-preview" className="min-w-0 scroll-mt-4">
      <Card
        icon={<DescriptionIcon size={26} />}
        title="Document Preview"
        className="h-full"
        action={
          <div className="flex items-center gap-1.5">
            <button type="button" aria-label="Zoom out" disabled={zoom === 0} onClick={() => setZoom(zoom - 1)} className={round}><RemoveCircleOutlineIcon size={24} /></button>
            <span aria-live="polite" className="w-12 text-center text-sm font-semibold text-ink">{ZOOMS[zoom] * 100}%</span>
            <button type="button" aria-label="Zoom in" disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom(zoom + 1)} className={round}><AddCircleIcon size={24} /></button>
            <button type="button" aria-label="Full screen" onClick={() => frame.current?.requestFullscreen?.()} className={`${round} ml-2`}><OpenInNewIcon size={22} /></button>
          </div>
        }
      >
        <div ref={frame} className="flex flex-col bg-[#5f6368]">
          <div className="max-h-[640px] overflow-auto p-4 sm:p-6 [:fullscreen_&]:max-h-none [:fullscreen_&]:flex-1">
            <div
              ref={page}
              className="mx-auto w-full max-w-[640px] transition-transform"
              style={{ zoom: ZOOMS[zoom], transform: `rotate(${turns * 90}deg) scale(${turns % 2 ? fit : 1})` }}
            >
              {children}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1 bg-[#2b2f33] px-3 py-2 text-sm text-white sm:gap-2">
            <button type="button" aria-label="Previous page" disabled className={bar}><ChevronLeftIcon size={22} /></button>
            <span>1 / 1</span>
            <button type="button" aria-label="Next page" disabled className={bar}><ChevronRightIcon size={22} /></button>
            <span aria-hidden className="mx-2 h-5 w-px bg-white/40" />
            {file && <OpenFileButton matterId={file.matterId} documentId={file.documentId} aria-label="Download" className={bar}><DownloadIcon size={20} /></OpenFileButton>}
            <button type="button" aria-label="Print" onClick={() => window.print()} className={bar}><PrintIcon size={20} /></button>
            <button type="button" aria-label="Rotate" onClick={rotate} className={bar}><RefreshIcon size={20} /></button>
          </div>
        </div>
      </Card>
    </div>
  );
}
