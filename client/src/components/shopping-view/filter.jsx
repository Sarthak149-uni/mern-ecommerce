import { filterOptions } from "@/config";
import { Fragment } from "react";
import { Label } from "../ui/label";
import { Checkbox } from "../ui/checkbox";
import { Separator } from "../ui/separator";

function ProductFilter({ filters, handleFilter }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_35px_rgba(15,23,42,.06)]">
      <div className="border-b border-slate-100 bg-gradient-to-br from-slate-50 to-white p-4">
        <p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-700">Refine your edit</p>
        <h2 className="mt-1 text-lg font-extrabold text-slate-950">Filters</h2>
        <p className="mt-1 text-xs text-slate-500">Narrow the collection to your style.</p>
      </div>
      <div className="space-y-5 p-4">
        {Object.keys(filterOptions).map((keyItem) => (
          <Fragment key={keyItem}>
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-[.14em] text-slate-800">{keyItem === "category" ? "Categories" : "Brands"}</h3>
              <div className="mt-3 grid gap-3">
                {filterOptions[keyItem].map((option) => (
                  <Label key={option.id} className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-600 transition hover:text-slate-950">
                    <Checkbox
                      checked={
                        filters &&
                        Object.keys(filters).length > 0 &&
                        filters[keyItem] &&
                        filters[keyItem].indexOf(option.id) > -1
                      }
                      onCheckedChange={() => handleFilter(keyItem, option.id)}
                    />
                    {option.label}
                  </Label>
                ))}
              </div>
            </div>
            <Separator />
          </Fragment>
        ))}
      </div>
    </div>
  );
}

export default ProductFilter;
