export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <div>
        <h2 className="text-base font-bold text-[#111111]">{title}</h2>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
