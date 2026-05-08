import { useState } from 'react';
import useFinanceData from './hooks/useFinanceData';
import Navigation from './components/Navigation';
import Toast from './components/Toast';
import Home from './pages/Home';
import RecurringExpenses from './pages/RecurringExpenses';
import History from './pages/History';
import TransactionModal from './modals/TransactionModal';
import RecurringModal from './modals/RecurringModal';
import ConfirmModal from './modals/ConfirmModal';
import QuickIncomeModal from './modals/QuickIncomeModal';

export default function App() {
  const {
    data, dataVersion, toast,
    addTransaction, updateTransaction, deleteTransaction,
    addRecurring, updateRecurring, deleteRecurring,
    toggleRecurring, applyRecurring,
  } = useFinanceData();

  const [page, setPage] = useState('home');
  const [txModal, setTxModal] = useState({ open: false, account: null, transaction: null });
  const [recurModal, setRecurModal] = useState({ open: false, recurring: null });
  const [confirmModal, setConfirmModal] = useState({ open: false, onConfirm: null, title: '', message: '' });
  const [quickIncomeOpen, setQuickIncomeOpen] = useState(false);

  function openTransactionModal(account, transaction = null) {
    setTxModal({ open: true, account, transaction });
  }

  function handleSaveTransaction(form) {
    const accountId = txModal.account.id;
    if (txModal.transaction) {
      updateTransaction(accountId, txModal.transaction.id, form);
    } else {
      addTransaction(accountId, form);
    }
    setTxModal({ open: false, account: null, transaction: null });
  }

  function handleQuickIncomeSave({ accountId, transaction }) {
    addTransaction(accountId, transaction);
    setQuickIncomeOpen(false);
  }

  function handleEditTransaction(tx) {
    const account = data.accounts[tx.accountId];
    openTransactionModal(account, tx);
  }

  function handleDeleteTransaction(accountId, txId) {
    setConfirmModal({
      open: true,
      title: '¿Eliminar transacción?',
      message: 'Esta acción no se puede deshacer.',
      onConfirm: () => {
        deleteTransaction(accountId, txId);
        setConfirmModal({ open: false });
      },
    });
  }

  function openRecurringModal(recurring = null) {
    setRecurModal({ open: true, recurring });
  }

  function handleSaveRecurring(form) {
    if (recurModal.recurring) {
      updateRecurring(recurModal.recurring.id, form);
    } else {
      addRecurring(form);
    }
    setRecurModal({ open: false, recurring: null });
  }

  function handleDeleteRecurring(id) {
    setConfirmModal({
      open: true,
      title: '¿Eliminar gasto recurrente?',
      message: 'Se eliminará permanentemente de la lista.',
      onConfirm: () => {
        deleteRecurring(id);
        setRecurModal({ open: false, recurring: null });
        setConfirmModal({ open: false });
      },
    });
  }

  return (
    <div className="min-h-screen" style={{ background: '#0f172a' }}>
      {page === 'home' && (
        <Home
          data={data}
          dataVersion={dataVersion}
          onAccountClick={openTransactionModal}
          onApplyRecurring={() => applyRecurring(data)}
          onQuickIncome={() => setQuickIncomeOpen(true)}
        />
      )}

      {page === 'recurring' && (
        <RecurringExpenses
          data={data}
          onAdd={() => openRecurringModal()}
          onEdit={openRecurringModal}
          onToggle={toggleRecurring}
          onApply={() => applyRecurring(data)}
        />
      )}

      {page === 'history' && (
        <History
          data={data}
          dataVersion={dataVersion}
          onEdit={handleEditTransaction}
          onDelete={handleDeleteTransaction}
        />
      )}

      <Navigation active={page} onChange={setPage} />
      <Toast toast={toast} />

      <QuickIncomeModal
        isOpen={quickIncomeOpen}
        onSave={handleQuickIncomeSave}
        onClose={() => setQuickIncomeOpen(false)}
      />

      <TransactionModal
        isOpen={txModal.open}
        account={txModal.account}
        transaction={txModal.transaction}
        onSave={handleSaveTransaction}
        onClose={() => setTxModal({ open: false, account: null, transaction: null })}
      />

      <RecurringModal
        isOpen={recurModal.open}
        recurring={recurModal.recurring}
        onSave={handleSaveRecurring}
        onDelete={handleDeleteRecurring}
        onClose={() => setRecurModal({ open: false, recurring: null })}
      />

      <ConfirmModal
        isOpen={confirmModal.open}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal({ open: false })}
      />
    </div>
  );
}
