import React from 'react';

// A generic data table component for admin views
const DataTable = ({ columns, data, keyExtractor, renderActions }) => {
  return (
    <div className="bg-eva-surface-container-lowest shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 overflow-x-auto">
      <table className="w-full text-left font-sans text-sm whitespace-nowrap">
        <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/30">
          <tr>
            {columns.map((col, index) => (
              <th key={col.key || index} className={\`font-medium p-4 \${index === 0 ? 'pl-6' : ''}\`}>
                {col.label}
              </th>
            ))}
            {renderActions && <th className="font-medium p-4 pr-6 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-eva-outline-variant/20">
          {data.map((row, rowIndex) => (
            <tr key={keyExtractor ? keyExtractor(row) : rowIndex} className="hover:bg-eva-surface-container-low/50 transition-colors">
              {columns.map((col, colIndex) => (
                <td key={col.key || colIndex} className={\`p-4 \${colIndex === 0 ? 'pl-6 font-medium text-eva-on-surface' : 'text-eva-on-surface-variant'}\`}>
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
              {renderActions && (
                <td className="p-4 pr-6 text-right">
                  {renderActions(row)}
                </td>
              )}
            </tr>
          ))}
          {data.length === 0 && (
             <tr>
               <td colSpan={columns.length + (renderActions ? 1 : 0)} className="p-8 text-center text-eva-on-surface-variant tracking-wide">
                 No records found.
               </td>
             </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
