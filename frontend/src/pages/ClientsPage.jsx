import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../utils/api.js'
import DataTable from '../components/DataTable.jsx'
import ClientForm from '../components/forms/ClientForm.jsx'
import FormModal from '../components/modals/FormModal.jsx'

const CLIENTS_PAGE_SIZE = 10
const clientColumns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'propertyTitle', label: 'Property' },
]

function ClientsPage() {
  const [clients, setClients] = useState([])
  const [properties, setProperties] = useState([])
  const [editingClientId, setEditingClientId] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [pageError, setPageError] = useState('')
  const [loadingClients, setLoadingClients] = useState(true)
  const [isPageChanging, setIsPageChanging] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const loadClients = useCallback(async () => {
    try {
      const response = await apiRequest(`/api/clients?page=${page}&pageSize=${CLIENTS_PAGE_SIZE}`)
      const nextTotalPages = Math.max(response.totalPages || 1, 1)
      setTotalPages(nextTotalPages)

      // If current page becomes invalid after data changes, go to the last valid page.
      if (page > nextTotalPages) {
        setPage(nextTotalPages)
        return
      }

      setClients(response.items)
    } catch (loadError) {
      setPageError(loadError.message)
    } finally {
      setLoadingClients(false)
      setIsPageChanging(false)
    }
  }, [page])

  const loadProperties = useCallback(async () => {
    try {
      const response = await apiRequest('/api/properties')
      setProperties(response)
    } catch (loadError) {
      setPageError(loadError.message)
    }
  }, [])

  const openCreateModal = () => {
    setIsCreateModalOpen(true)
  }

  const closeCreateModal = () => {
    setIsCreateModalOpen(false)
  }

  useEffect(() => {
    void loadClients()
  }, [loadClients])

  useEffect(() => {
    void loadProperties()
  }, [loadProperties])

  const onCreated = async () => {
    closeCreateModal()
    if (page === 1) {
      await loadClients()
    } else {
      setLoadingClients(true)
      setPage(1)
    }
  }

  const startEdit = (clientId) => {
    setEditingClientId(clientId)
  }

  const cancelEdit = () => {
    setEditingClientId(null)
  }

  const onUpdated = async () => {
    await loadClients()
    cancelEdit()
  }

  const onDelete = async (clientId) => {
    const isConfirmed = window.confirm('Delete this client?')
    if (!isConfirmed) return

    setPageError('')
    setDeletingId(clientId)
    try {
      await apiRequest(`/api/clients/${clientId}`, { method: 'DELETE' })
      await loadClients()
      if (editingClientId === clientId) {
        cancelEdit()
      }
    } catch (deleteError) {
      setPageError(deleteError.message)
    } finally {
      setDeletingId(null)
    }
  }

  const tableColumns = [
    ...clientColumns,
    {
      key: 'actions',
      label: 'Actions',
      render: (client) => (
        <div className="row-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => startEdit(client.id)}
            disabled={deletingId === client.id}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={() => onDelete(client.id)}
            disabled={deletingId === client.id}
          >
            {deletingId === client.id ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      ),
    },
  ]

  const onPageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return
    setLoadingClients(true)
    setIsPageChanging(true)
    setPage(nextPage)
  }

  return (
    <section className="page-content">
      <div className="card">
        <div className="header-actions">
          <h2>My Clients</h2>
          <button type="button" onClick={openCreateModal} disabled={properties?.length === 0}>
            Add Client
          </button>
        </div>
        {properties.length === 0 ? (
          <p className="muted">Add a property first to associate clients.</p>
        ) : null}
        {pageError ? <p className="error">{pageError}</p> : null}
        {loadingClients ? <p>Loading clients...</p> : null}
        {!loadingClients ? (
          <DataTable
            columns={tableColumns}
            rows={clients}
            rowKey={(client) => client.id}
            emptyText="No clients yet."
            page={page}
            totalPages={totalPages}
            onPageChange={onPageChange}
            isPagingDisabled={isPageChanging}
          />
        ) : null}
      </div>

      {isCreateModalOpen ? (
        <FormModal title="Add Client" onClose={closeCreateModal}>
          <ClientForm
            key="create-client-form"
            properties={properties}
            mode="create"
            onSaved={onCreated}
            onCancel={closeCreateModal}
          />
        </FormModal>
      ) : null}

      {editingClientId ? (
        <FormModal title="Edit Client" onClose={cancelEdit}>
          <ClientForm
            key={`edit-client-${editingClientId}`}
            mode="edit"
            clientId={editingClientId}
            properties={properties}
            onSaved={onUpdated}
          />
        </FormModal>
      ) : null}
    </section>
  )
}

export default ClientsPage
