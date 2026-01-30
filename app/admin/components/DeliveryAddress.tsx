import { MapPin, Phone } from "lucide-react";

interface DeliveryAddressProps {
  address?: string;
  customerPhone?: string;
}

export const DeliveryAddress = ({
  address,
  customerPhone,
}: DeliveryAddressProps) => {
  return (
    <div className="bg-stone-50 p-3 rounded-lg border border-stone-100 mb-4">
      <div className="flex items-start gap-2">
        <MapPin className="text-stone-400 mt-0.5 shrink-0" size={16} />
        <p className="text-sm text-stone-700 leading-relaxed">
          {address || "Alamat tidak dicantumkan"}
        </p>
      </div>
      {customerPhone && (
        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-stone-200">
          <Phone size={14} className="text-stone-400" />
          <span className="text-xs text-stone-600 font-mono">
            {customerPhone}
          </span>
        </div>
      )}
    </div>
  );
};
