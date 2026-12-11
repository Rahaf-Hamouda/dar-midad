import { useState } from 'react';
import { CATEGORY_META, COLOR_META } from '../data/seedData';
import { TemplateItem } from '../types';

interface SpecimenVisualProps {
  template: TemplateItem;
  brandName?: string;
  className?: string;
}

export function SpecimenVisual({
  template,
  brandName = 'دار مِداد',
  className = '',
}: SpecimenVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (template.imageUrl && !imgError) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#ECEAE3] ${className}`}>
        <img
          src={template.imageUrl}
          alt={template.title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const colorInfo = COLOR_META[template.color];
  const isLightSurface = template.color === 'white' || template.color === 'gold';
  const stageBg =
    template.color === 'white'
      ? 'bg-[#EAE7DF]'
      : template.color === 'black'
        ? 'bg-[#202226]'
        : 'bg-[#EBE8E1]';

  const cardBg =
    template.color === 'white'
      ? '#FFFFFF'
      : template.color === 'black'
        ? '#141518'
        : template.color === 'navy'
          ? '#182844'
          : template.color === 'emerald'
            ? '#164234'
            : template.color === 'gold'
              ? '#D7C3A0'
              : '#5A1E2A';

  const foilStroke = isLightSurface ? '#8F6B36' : '#D5B57D';
  const inkColor = isLightSurface ? '#141517' : '#F6F4EE';
  const mutedInk = isLightSurface ? '#6B6D73' : '#C9C5BB';
  const cropMarkColor = template.color === 'black' ? 'rgba(255,255,255,0.22)' : 'rgba(20,21,23,0.18)';

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center p-6 ${stageBg} ${className}`}
    >
      {/* Authentic Press Proof Registration / Crop Marks */}
      <div
        className="absolute top-3.5 right-3.5 w-2.5 h-2.5 border-t border-r pointer-events-none"
        style={{ borderColor: cropMarkColor }}
      />
      <div
        className="absolute top-3.5 left-3.5 w-2.5 h-2.5 border-t border-l pointer-events-none"
        style={{ borderColor: cropMarkColor }}
      />
      <div
        className="absolute bottom-3.5 right-3.5 w-2.5 h-2.5 border-b border-r pointer-events-none"
        style={{ borderColor: cropMarkColor }}
      />
      <div
        className="absolute bottom-3.5 left-3.5 w-2.5 h-2.5 border-b border-l pointer-events-none"
        style={{ borderColor: cropMarkColor }}
      />

      {template.specimenStyle === 'rigid-box' ? (
        <div className="relative w-44 h-36 transition-transform duration-500 group-hover:-translate-y-1">
          <div className="absolute -bottom-3 inset-x-3 h-4 rounded-full bg-black/15 blur-md" />
          <div
            className="absolute inset-x-2 bottom-0 h-24 rounded-[2px] border shadow-sm"
            style={{
              backgroundColor: template.color === 'white' ? '#F8F7F4' : '#F4F1EA',
              borderColor: 'rgba(20,21,23,0.1)',
            }}
          />
          <div
            className="absolute inset-x-0 top-1 h-16 rounded-[2px] border flex flex-col items-center justify-center shadow-md"
            style={{
              backgroundColor: cardBg,
              borderColor: isLightSurface ? '#DEDAD0' : 'rgba(255,255,255,0.12)',
            }}
          >
            <div
              className="w-8 h-8 border rotate-45 flex items-center justify-center"
              style={{ borderColor: foilStroke }}
            >
              <span
                className="-rotate-45 font-editorial text-xs font-bold"
                style={{ color: foilStroke }}
              >
                {brandName.trim()[0] || 'م'}
              </span>
            </div>
          </div>
          <div className="absolute bottom-3 inset-x-0 text-center">
            <span className="font-mono text-[10px] tracking-widest text-[#6B6D73]">
              {template.code}
            </span>
          </div>
        </div>
      ) : template.specimenStyle === 'editorial-fold' ? (
        <div className="relative w-56 h-36 flex shadow-lg transition-transform duration-500 group-hover:-translate-y-1">
          <div
            className="w-1/2 h-full border p-3.5 flex flex-col justify-between"
            style={{
              backgroundColor: cardBg,
              borderColor: isLightSurface ? '#DFDCD3' : 'rgba(255,255,255,0.12)',
            }}
          >
            <span className="font-mono text-[9px] tracking-wider" style={{ color: foilStroke }}>
              {template.code}
            </span>
            <div>
              <div className="w-10 h-[1.5px] mb-2" style={{ backgroundColor: foilStroke }} />
              <div className="font-editorial text-sm leading-snug" style={{ color: inkColor }}>
                {brandName}
              </div>
              <div className="text-[9px] mt-0.5" style={{ color: mutedInk }}>
                {CATEGORY_META[template.category].shortLabel}
              </div>
            </div>
          </div>
          <div
            className="w-1/2 h-full border-y border-l p-3.5 flex flex-col justify-between"
            style={{
              backgroundColor: isLightSurface ? '#F8F7F3' : '#FAF9F6',
              borderColor: '#DFDCD3',
            }}
          >
            <div className="space-y-1.5">
              <div className="h-1.5 w-16 bg-[#141517]/15" />
              <div className="h-1 w-full bg-[#141517]/10" />
              <div className="h-1 w-4/5 bg-[#141517]/10" />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="h-10 bg-[#E6E2D8]" />
              <div className="h-10 bg-[#D9D3C5]" />
            </div>
          </div>
        </div>
      ) : template.specimenStyle === 'crest-invitation' ? (
        <div className="relative flex items-center justify-center transition-transform duration-500 group-hover:-translate-y-1">
          <div
            className="absolute -right-4 top-3 w-36 h-44 rounded-[2px] border shadow-sm opacity-90"
            style={{
              backgroundColor: isLightSurface ? '#F3F1EB' : '#25272C',
              borderColor: isLightSurface ? '#DEDAD0' : 'rgba(255,255,255,0.1)',
            }}
          />
          <div
            className="relative w-36 h-44 rounded-[2px] border p-3.5 shadow-md flex flex-col items-center justify-between text-center"
            style={{
              backgroundColor: cardBg,
              borderColor: isLightSurface ? '#DEDAD0' : 'rgba(255,255,255,0.15)',
            }}
          >
            <div
              className="w-full h-full border p-3 flex flex-col items-center justify-between"
              style={{ borderColor: foilStroke }}
            >
              <span className="font-mono text-[8px] tracking-widest" style={{ color: foilStroke }}>
                {colorInfo.label}
              </span>
              <div className="space-y-1">
                <div className="font-editorial text-lg leading-none" style={{ color: inkColor }}>
                  دعوة خاصة
                </div>
                <div className="w-6 h-[1px] mx-auto" style={{ backgroundColor: foilStroke }} />
              </div>
              <span className="font-mono text-[8px]" style={{ color: mutedInk }}>
                {template.code}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative w-60 h-36 transition-transform duration-500 group-hover:-translate-y-1">
          <div
            className="absolute right-3 top-3 w-52 h-32 rounded-[2px] border opacity-85"
            style={{
              backgroundColor: cardBg,
              borderColor: foilStroke,
              boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
            }}
          />
          <div
            className="relative w-52 h-32 rounded-[2px] border p-4 flex flex-col justify-between shadow-md"
            style={{
              backgroundColor: cardBg,
              borderColor: isLightSurface ? '#E2DFD7' : 'rgba(255,255,255,0.16)',
              borderBottomWidth: '2px',
              borderBottomColor: foilStroke,
            }}
          >
            <div className="flex items-start justify-between">
              <div
                className="w-6 h-6 border flex items-center justify-center"
                style={{ borderColor: foilStroke }}
              >
                <span className="font-editorial text-xs font-bold" style={{ color: foilStroke }}>
                  {brandName.trim()[0] || 'م'}
                </span>
              </div>
              <span className="font-mono text-[9px]" style={{ color: mutedInk }}>
                {template.code}
              </span>
            </div>

            <div className="text-right">
              <div className="font-editorial text-base leading-tight" style={{ color: inkColor }}>
                {brandName}
              </div>
              <div className="text-[10px] mt-1" style={{ color: mutedInk }}>
                {template.paperSpec}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
