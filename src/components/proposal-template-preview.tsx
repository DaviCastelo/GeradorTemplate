import { cn } from "@/lib/utils";
import { GvaLogo } from "@/components/logo";
import { BarChart, Image as ImageIcon, Pilcrow } from "lucide-react";

type ProposalTemplatePreviewProps = {
  layoutId: string;
};

const layouts: { [key: string]: React.ReactNode } = {
  "classic-corporate": (
    <div className="flex h-full bg-white">
      <div className="w-1/3 bg-slate-800 p-2 flex flex-col justify-between">
        <GvaLogo className="h-3 w-8" />
        <div className="space-y-1">
            <div className="h-1 w-1/2 rounded-sm bg-slate-300" />
            <div className="h-1 w-full rounded-sm bg-slate-300" />
            <div className="h-1 w-3/4 rounded-sm bg-slate-300" />
        </div>
      </div>
      <div className="w-2/3 p-2 flex flex-col">
        <div className="h-2 w-1/2 rounded-sm bg-slate-800" />
        <div className="space-y-1 mt-2 flex-grow">
            <div className="h-1.5 w-full rounded-sm bg-slate-300" />
            <div className="h-1.5 w-5/6 rounded-sm bg-slate-300" />
            <div className="h-1.5 w-full rounded-sm bg-slate-300 mt-2" />
        </div>
      </div>
    </div>
  ),
  "modern-minimalist": (
    <div className="flex flex-col h-full bg-white">
      <div className="bg-slate-100 p-2 flex justify-between items-center">
        <div className="h-2 w-1/4 rounded-sm bg-slate-800" />
        <GvaLogo className="h-3 w-8" />
      </div>
      <div className="flex-grow p-2 space-y-2">
        <div className="h-1.5 w-full rounded-sm bg-slate-300" />
        <div className="h-1.5 w-5/6 rounded-sm bg-slate-300" />
        <div className="h-1.5 w-full rounded-sm bg-slate-300 mt-2" />
        <div className="h-1.5 w-3/4 rounded-sm bg-slate-300" />
      </div>
      <div className="h-1 w-full rounded-sm bg-slate-400 mt-auto" />
    </div>
  ),
  "sidebar-spotlight": (
    <div className="flex gap-2 p-2 h-full bg-white">
      <div className="w-1/3 bg-slate-100 rounded-sm p-1.5 space-y-2">
        <div className="h-1.5 w-full rounded-sm bg-slate-400" />
        <div className="h-1.5 w-3/4 rounded-sm bg-slate-400" />
        <div className="h-1.5 w-full rounded-sm bg-slate-400 mt-4" />
        <div className="h-1.5 w-1/2 rounded-sm bg-slate-400" />
      </div>
      <div className="w-2/3 flex flex-col gap-2">
        <GvaLogo className="h-3 w-8 self-end" />
        <div className="h-2 w-3/4 rounded-sm bg-slate-800" />
        <div className="space-y-1 mt-2 flex-grow">
          <div className="h-1.5 w-full rounded-sm bg-slate-300" />
          <div className="h-1.5 w-5/6 rounded-sm bg-slate-300" />
        </div>
      </div>
    </div>
  ),
  "data-driven": (
    <div className="flex flex-col gap-2 p-2 h-full bg-white">
      <div className="flex items-center justify-between">
        <div className="h-2 w-1/2 rounded-sm bg-slate-800" />
        <GvaLogo className="h-3 w-8" />
      </div>
      <div className="flex-grow grid grid-cols-2 gap-2 items-center">
        <div className="bg-slate-100 rounded-sm p-1.5 h-16 flex items-center justify-center">
          <BarChart className="w-6 h-6 text-slate-400" />
        </div>
        <div className="space-y-1">
          <div className="h-1.5 w-full rounded-sm bg-slate-300" />
          <div className="h-1.5 w-full rounded-sm bg-slate-300" />
          <div className="h-1.5 w-3/4 rounded-sm bg-slate-300" />
        </div>
      </div>
    </div>
  ),
  "creative-bold": (
    <div className="p-2 h-full overflow-hidden relative bg-white">
      <div className="absolute top-2 right-2">
        <GvaLogo className="h-3 w-8" />
      </div>
      <div className="h-3 w-1/2 rounded-sm bg-slate-800 -rotate-6 mt-4 ml-[-0.5rem]" />
      <div className="space-y-1 mt-4 flex-grow">
        <div className="h-1.5 w-5/6 rounded-sm bg-slate-300" />
        <div className="h-1.5 w-full rounded-sm bg-slate-300" />
      </div>
      <div className="absolute bottom-4 left-0 right-0 p-2 flex justify-end">
         <ImageIcon className="w-10 h-10 text-slate-400/50 " />
      </div>
    </div>
  ),
  "compact-info": (
     <div className="flex flex-col gap-2 p-2 h-full bg-white">
       <div className="flex items-center justify-between">
         <GvaLogo className="h-3 w-8" />
         <div className="text-right text-[6px] text-slate-500">
           <p>Proposal #123</p>
           <p>Date: 2024-07-26</p>
         </div>
       </div>
       <div className="h-px w-full bg-slate-200 my-1" />
       <div className="grid grid-cols-2 gap-x-2 flex-grow text-slate-600">
         <div className="space-y-1 text-[5px]">
            <div className="h-1.5 w-1/2 rounded-sm bg-slate-800 mb-1" />
            <div className="h-1 w-full rounded-sm bg-slate-300" />
            <div className="h-1 w-full rounded-sm bg-slate-300" />
            <div className="h-1 w-3/4 rounded-sm bg-slate-300" />
         </div>
         <div className="space-y-1 text-[5px]">
            <div className="h-1.5 w-1/2 rounded-sm bg-slate-800 mb-1" />
            <div className="h-1 w-full rounded-sm bg-slate-300" />
            <div className="h-1 w-full rounded-sm bg-slate-300" />
            <div className="h-1 w-3/4 rounded-sm bg-slate-300" />
         </div>
       </div>
    </div>
  ),
};

export default function ProposalTemplatePreview({ layoutId }: ProposalTemplatePreviewProps) {
  return (
    <div className="aspect-[1/1.414] w-full bg-card rounded-md border shadow-sm overflow-hidden">
      {layouts[layoutId] || <div>Layout not found</div>}
    </div>
  );
}
