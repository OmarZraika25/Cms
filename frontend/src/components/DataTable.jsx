function DataTable({
  columns,
  rows,
  rowKey,
  emptyText,
  page,
  totalPages,
  onPageChange,
  isPagingDisabled = false,
}) {
  if (!rows?.length) {
    return <p>{emptyText}</p>
  }

  const hasPagination = Number.isInteger(page) && Number.isInteger(totalPages) && totalPages > 1

  return (
    <>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={rowKey(row, index)}>
                {columns.map((column) => (
                  <td key={column.key}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasPagination ? (
        <div className="pagination">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1 || isPagingDisabled}
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages || isPagingDisabled}
          >
            Next
          </button>
        </div>
      ) : null}
    </>
  )
}

export default DataTable
