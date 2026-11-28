import { useState, useEffect } from 'react';
import './App.css';

type Document = {
  trackingId: string;
  userName: string;
  documentName: string;
  submittedDate: string;
  status: string;
  remarks: string;
};

const initialDocuments: Document[] = [
  {
    trackingId: 'DOC-2026-001',
    userName: 'Jane Doe',
    documentName: 'Certificate of Enrollment',
    submittedDate: 'October 20, 2026',
    status: 'Processing',
    remarks: 'Your document is currently being processed. Please wait for further updates.',
  },
  {
    trackingId: 'DOC-2026-002',
    userName: 'John Smith',
    documentName: 'Transcript of Records',
    submittedDate: 'October 22, 2026',
    status: 'Approved',
    remarks: 'Your document request has been approved. You may now claim your document.',
  },
  {
    trackingId: 'DOC-2026-003',
    userName: 'Alice Johnson',
    documentName: 'Certificate of Good Moral',
    submittedDate: 'October 25, 2026',
    status: 'Pending',
    remarks: 'Your document request is waiting for review.',
  },
];

const remarksByStatus: Record<string, string> = {
  Pending: 'Your document request is waiting for review.',
  Processing: 'Your document is currently being processed. Please wait for further updates.',
  Approved: 'Your document request has been approved. You may now claim your document.',
};

const formatDate = (isoDate: string) => {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

function App() {
  const [documents, setDocuments] = useState<Document[]>(initialDocuments);

  const [trackingId, setTrackingId] = useState('');
  const [result, setResult] = useState<Document | null>(null);
  const [message, setMessage] = useState('');
  const [editStatus, setEditStatus] = useState<string>('');
  const [savedNote, setSavedNote] = useState('');

  const [newUserName, setNewUserName] = useState('');
  const [newDocName, setNewDocName] = useState('');
  const [newDate, setNewDate] = useState(''); // ISO format: YYYY-MM-DD
  const [newStatus, setNewStatus] = useState('Pending');
  const [newTrackingId, setNewTrackingId] = useState('');
  const [createMessage, setCreateMessage] = useState('');
  const [lastCreatedId, setLastCreatedId] = useState('');

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<'none' | 'create' | 'all'>('none');

  const checkStatus = () => {
    setSavedNote('');
    if (!trackingId.trim()) {
      setResult(null);
      setMessage('Please enter your tracking ID first.');
      return;
    }

    const found = documents.find(
      (doc) => doc.trackingId.toLowerCase() === trackingId.trim().toLowerCase()
    );

    if (found) {
      setResult(found);
      setEditStatus(found.status);
      setMessage('');
    } else {
      setResult(null);
      setMessage('Oops! We could not find your document. Please check your tracking ID.');
    }
  };

  const clearForm = () => {
    setTrackingId('');
    setResult(null);
    setMessage('');
    setEditStatus('');
    setSavedNote('');
  };

  const saveStatus = () => {
    if (!result) return;

    const updated: Document = {
      ...result,
      status: editStatus,
      remarks: remarksByStatus[editStatus] ?? result.remarks,
    };

    setDocuments((prev) =>
      prev.map((d) => (d.trackingId === updated.trackingId ? updated : d))
    );
    setResult(updated);
    setSavedNote(`Status updated to "${editStatus}".`);
  };

  const handleAllDocsStatusChange = (trackingId: string, newStatus: string) => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.trackingId === trackingId) {
          return {
            ...doc,
            status: newStatus,
            remarks: remarksByStatus[newStatus] || doc.remarks,
          };
        }
        return doc;
      })
    );

    if (result && result.trackingId === trackingId) {
      setResult((prev) =>
        prev ? { ...prev, status: newStatus, remarks: remarksByStatus[newStatus] } : null
      );
    }
  };

  useEffect(() => {
    if (activeModal === 'create') {
      const year = '2026';
      const existingNumbers = documents
        .map((d) => d.trackingId.split('-')[2])
        .filter((n) => n && !isNaN(Number(n)))
        .map(Number);
      const nextNumber = String(
        (existingNumbers.length ? Math.max(...existingNumbers) : 0) + 1
      ).padStart(3, '0');

      setNewTrackingId(`DOC-${year}-${nextNumber}`);
    }
  }, [activeModal, documents]);

  const createRequest = () => {
    setCreateMessage('');
    setLastCreatedId('');

    if (!newUserName.trim() || !newDocName.trim() || !newDate.trim()) {
      setCreateMessage('Please fill in your name, document name, and date.');
      return;
    }

    const newDoc: Document = {
      trackingId: newTrackingId,
      userName: newUserName.trim(),
      documentName: newDocName.trim(),
      submittedDate: formatDate(newDate),
      status: newStatus,
      remarks: remarksByStatus[newStatus] || remarksByStatus['Pending'],
    };

    setDocuments((prev) => [...prev, newDoc]);
    setLastCreatedId(newDoc.trackingId);

    setNewUserName('');
    setNewDocName('');
    setNewDate('');
    setNewStatus('Pending');

    setCreateMessage(`Request created successfully! Your tracking ID is ${newDoc.trackingId}.`);
  };

  const openModal = (type: 'create' | 'all') => {
    setActiveModal(type);
    setIsMenuOpen(false);
    if (type === 'create') {
      setCreateMessage('');
      setLastCreatedId('');
      setNewUserName('');
      setNewDocName('');
      setNewDate('');
      setNewStatus('Pending');
    }
  };

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">✿</div>
          <div>
            <p>DOCUMENT TRACKING SYSTEM</p>
          </div>
        </div>
      </nav>

      <main className="main-container">

        {/* INTRO */}
        <section className="intro">
          <h1>
            Check My <span>Document</span> Status
          </h1>
          <p></p>
        </section>

        {/* SEARCH CARD */}
        <section className="search-card">
          <div className="card-heading">
            <div>
              <span className="small-label">DOCUMENT TRACKING</span>
              <h2>Find your request</h2>
            </div>
            <div className="flower">✿</div>
          </div>

          <label htmlFor="tracking">Your tracking ID</label>

          <div className="input-wrapper">
            <span>♡</span>
            <input
              id="tracking"
              type="text"
              placeholder="e.g. DOC-2026-001"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') checkStatus();
              }}
            />
          </div>

          <div className="button-group">
            <button className="search-button" onClick={checkStatus}>
              Check My Status <span>→</span>
            </button>
            <button className="reset-button" onClick={clearForm}>
              Clear
            </button>
          </div>

          {message && (
            <div className="message">
              <span>♡</span> {message}
            </div>
          )}

          <p className="privacy-note">
            ♡ Your tracking information is important to us.
          </p>
        </section>

        {/* RESULT */}
        {result && (
          <section className="result-card">
            <div className="result-top">
              <div>
                <span className="small-label">REQUEST DETAILS</span>
                <h2>Your document update</h2>
              </div>
              <span className={`status-badge ${result.status.toLowerCase()}`}>
                {result.status}
              </span>
            </div>

            <div className="document-details">
              <div className="detail-row">
                <span>♡ Name</span>
                <strong>{result.userName}</strong>
              </div>
              <div className="detail-row">
                <span>♡ Tracking ID</span>
                <strong>{result.trackingId}</strong>
              </div>
              <div className="detail-row">
                <span>♡ Document Name</span>
                <strong>{result.documentName}</strong>
              </div>
              <div className="detail-row">
                <span>♡ Date Submitted</span>
                <strong>{result.submittedDate}</strong>
              </div>
              <div className="detail-row">
                <span>♡ Current Status</span>
                <strong>{result.status}</strong>
              </div>
            </div>

            <div className="remarks">
              <span>✿ A little update</span>
              <p>{result.remarks}</p>
            </div>

            {result.status === 'Processing' && (
              <div className="status-editor">
                <div className="status-editor-heading">
                  <span className="small-label">UPDATE STATUS</span>
                  <span className="editor-flower">✿</span>
                </div>

                <p className="editor-hint">♡ Choose a new status for this request</p>

                <div className="status-options">
                  {['Pending', 'Processing', 'Approved'].map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`status-option ${option.toLowerCase()} ${
                        editStatus === option ? 'selected' : ''
                      }`}
                      onClick={() => {
                        setEditStatus(option);
                        setSavedNote('');
                      }}
                    >
                      <span className="option-icon">
                        {option === 'Pending' && '◷'}
                        {option === 'Processing' && '↻'}
                        {option === 'Approved' && '✓'}
                      </span>
                      {option}
                    </button>
                  ))}
                </div>

                <button className="save-button" onClick={saveStatus}>
                  Save Status <span>✿</span>
                </button>

                {savedNote && (
                  <p className="saved-note">
                    <span>♡</span> {savedNote}
                  </p>
                )}
              </div>
            )}
          </section>
        )}

        {/* STATUS GUIDE */}
        <section className="status-guide">
          <div className="guide-heading">
            <div>
              <span className="small-label">STATUS EXPLAINED</span>
              <h2>Know Your Status</h2>
            </div>
            <span className="guide-flower">♡</span>
          </div>

          <div className="guide-row">
            <span className="guide-icon pending-icon">◷</span>
            <div>
              <strong>Pending</strong>
              <p>Your document is waiting for review.</p>
            </div>
          </div>

          <div className="guide-row">
            <span className="guide-icon processing-icon">↻</span>
            <div>
              <strong>Processing</strong>
              <p>Your document is currently being processed.</p>
            </div>
          </div>

          <div className="guide-row">
            <span className="guide-icon approved-icon">✓</span>
            <div>
              <strong>Approved</strong>
              <p>Your document request has been approved.</p>
            </div>
          </div>
        </section>

        <div className="bottom-note">
          <span>✿</span>
        </div>

      </main>

      <footer>
        <p>© 2026 Document Tracking System | All Rights Reserved</p>
      </footer>

      {/* FLOATING ACTION MENU */}
      {isMenuOpen && (
        <div className="menu-overlay" onClick={() => setIsMenuOpen(false)}></div>
      )}

      <div className="fab-container">
        {isMenuOpen && (
          <div className="fab-menu">
            <button className="fab-item" onClick={() => openModal('create')}>
              <span className="fab-icon">✿</span>
              Create Request
            </button>
            <button className="fab-item" onClick={() => openModal('all')}>
              <span className="fab-icon">♡</span>
              Show All Documents
            </button>
          </div>
        )}
        <button
          className={`fab-button ${isMenuOpen ? 'active' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="5" r="2" fill="currentColor" />
            <circle cx="12" cy="12" r="2" fill="currentColor" />
            <circle cx="12" cy="19" r="2" fill="currentColor" />
          </svg>
        </button>
      </div>

      {/* CREATE REQUEST MODAL */}
      {activeModal === 'create' && (
        <div className="modal-backdrop">
          <div className="modal-content create-modal-content">
            <button className="modal-close" onClick={() => setActiveModal('none')}>✕</button>

            <section className="create-card">
              <div className="card-heading">
                <div>
                  <span className="small-label">NEW REQUEST</span>
                  <h2>Create a request</h2>
                </div>
                <div className="flower">✿</div>
              </div>

              <div className="create-form">
                <div className="create-heading">
                  <span className="small-label">DOCUMENT DETAILS</span>
                </div>

                <div className="auto-id-display">
                  <span className="small-label">AUTO-GENERATED TRACKING ID</span>
                  <strong>{newTrackingId}</strong>
                </div>

                <label htmlFor="userName">Full Name</label>
                <div className="input-wrapper">
                  <span>♡</span>
                  <input
                    id="userName"
                    type="text"
                    placeholder="e.g. Maria Clara"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                  />
                </div>

                <label htmlFor="docName">Document name</label>
                <div className="input-wrapper">
                  <span>✿</span>
                  <input
                    id="docName"
                    type="text"
                    placeholder="e.g. Certificate of Enrollment"
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                  />
                </div>

                <label htmlFor="docDate">Date submitted</label>
                <div className="input-wrapper">
                  <span>♡</span>
                  <input
                    id="docDate"
                    type="date"
                    value={newDate}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                </div>

                <label htmlFor="docStatus">Current Status</label>
                <div className="input-wrapper select-wrapper">
                  <span>◷</span>
                  <select
                    id="docStatus"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Approved">Approved</option>
                  </select>
                </div>

                <button className="search-button create-submit" onClick={createRequest}>
                  Submit Request <span>→</span>
                </button>

                {createMessage && (
                  <div className="message">
                    <span>♡</span> {createMessage}
                    {lastCreatedId && (
                      <button
                        className="use-id-button"
                        onClick={() => {
                          setTrackingId(lastCreatedId);
                          setActiveModal('none');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        Use {lastCreatedId}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* SHOW ALL DOCUMENTS MODAL */}
      {activeModal === 'all' && (
        <div className="modal-backdrop">
          <div className="modal-content all-docs-modal-content">
            <button className="modal-close" onClick={() => setActiveModal('none')}>✕</button>

            <div className="all-docs-header">
              <span className="small-label">ALL RECORDS</span>
              <h2>User Documents</h2>
              <p>Viewing all submitted requests in the system.</p>
            </div>

            <div className="all-docs-list">
              {documents.map((doc) => (
                <div key={doc.trackingId} className="doc-list-item">
                  <div className="doc-list-info">
                    <h4>{doc.documentName}</h4>
                    <p><strong>{doc.userName}</strong> • {doc.trackingId}</p>
                    <p style={{ fontSize: '10px', marginTop: '4px', opacity: 0.8 }}>
                      Submitted: {doc.submittedDate}
                    </p>
                  </div>

                  <div className="all-docs-status-wrapper">
                    <select
                      className={`all-docs-status-select ${doc.status.toLowerCase()}`}
                      value={doc.status}
                      onChange={(e) => handleAllDocsStatusChange(doc.trackingId, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Approved">Approved</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;