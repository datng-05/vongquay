export default function ResultList({ results, clear, vi }) {
  return (
    <div className="flex flex-col flex-1 min-h-0 gap-3">
      <button
        className="btn self-start"
        disabled={!results.length}
        onClick={clear}
      >
        {vi ? "Xóa lịch sử" : "Clear results"}
      </button>
      <ol
        className="box flex-1 overflow-auto list-decimal list-inside"
        reversed
      >
        {!results.length && (
          <li className="list-none text-gray-500">
            {vi ? "Chưa có kết quả" : "No results yet"}
          </li>
        )}
        {results.map((name, i) => (
          <li key={i} className="wrap-anywhere">
            {i === 0 && (
              <img
                className="inline mr-2"
                width="16"
                height="16"
                src="./images/Flag.svg"
                alt=""
              />
            )}
            {name}
          </li>
        ))}
      </ol>
    </div>
  );
}
