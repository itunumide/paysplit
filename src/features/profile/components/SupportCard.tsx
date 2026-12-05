export function SupportCard() {
  return (
    <div className="space-y-3">
      <h3 className="font-medium text-slate-900">Support</h3>
      <div className="space-y-2">
        <button className="w-full flex items-center gap-3 rounded-xl bg-white p-3 text-left hover:bg-slate-50 transition-colors">
          <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-slate-900">Help Center</p>
            <p className="text-xs text-slate-500">Browse FAQs and guides</p>
          </div>
        </button>
        <button className="w-full flex items-center gap-3 rounded-xl bg-white p-3 text-left hover:bg-slate-50 transition-colors">
          <div className="h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center">
            <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-slate-900">Contact Support</p>
            <p className="text-xs text-slate-500">Chat with our team</p>
          </div>
        </button>
        <button className="w-full flex items-center gap-3 rounded-xl bg-white p-3 text-left hover:bg-slate-50 transition-colors">
          <div className="h-10 w-10 rounded-lg bg-purple-50 flex items-center justify-center">
            <svg className="h-5 w-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-slate-900">Report Issue</p>
            <p className="text-xs text-slate-500">Report a bug or problem</p>
          </div>
        </button>
      </div>
    </div>
  );
}