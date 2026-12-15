import React from 'react';

const DataTable = ({
  columns = [],
  data = [],
  keyExtractor,
  renderActions,
  emptyMessage = 'No records found.',
}) => {
  return (
    <div className="eva-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left font-sans text-sm whitespace-nowrap">
          <thead className="bg-eva-surface-container-low text-eva-on-surface-variant border-b border-eva-outline-variant/60">
            <tr>
              {columns.map((col, index) => (
                <th
                  key={col.key || index}
                  scope="col"
                  className={`eva-eyebrow py-3.5 px-4 ${index === 0 ? 'pl-6' : ''}`}
                >
                  {col.label}
                </th>
              ))}
              {renderActions && (
                <th scope="col" className="eva-eyebrow py-3.5 px-4 pr-6 text-right">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-eva-outline-variant/40">
            {data.map((row, rowIndex) => (
              <tr
                key={keyExtractor ? keyExtractor(row) : row.id ?? rowIndex}
                className="hover:bg-eva-surface-container-low/60 transition-colors"
              >
                {columns.map((col, colIndex) => (
                  <td
                    key={col.key || colIndex}
                    className={`py-3.5 px-4 ${
                      colIndex === 0
                        ? 'pl-6 font-medium text-eva-on-surface'
                        : 'text-eva-on-surface-variant'
                    }`}
                  >
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
                {renderActions && (
                  <td className="py-3.5 px-4 pr-6 text-right">
                    {renderActions(row)}
                  </td>
                )}
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + (renderActions ? 1 : 0)}
                  className="py-12 px-6 text-center text-eva-on-surface-variant text-sm"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
