import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usersApi } from '../api/users';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import type { Paginated, User } from '../types';

const PAGE_SIZE = 10;

export default function UsersListPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Paginated<User> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await usersApi.list({ page, pageSize: PAGE_SIZE, sortBy: 'createdAt', order: 'desc' });
      setResult(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onDelete(user: User) {
    if (!window.confirm(`Delete ${user.name}? This is a soft delete.`)) return;
    try {
      await usersApi.remove(user.id);
      // If we deleted the last row on a page, step back a page.
      if (result && result.data.length === 1 && page > 1) setPage((p) => p - 1);
      else void load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete user');
    }
  }

  function onLogout() {
    logout();
    navigate('/login');
  }

  return (
    <main className="page">
      <header className="page-header">
        <h1>Users</h1>
        <div className="actions">
          <Link className="button" to="/users/new">
            + New user
          </Link>
          <button className="button secondary" onClick={onLogout}>
            Log out
          </button>
        </div>
      </header>

      {error && (
        <p className="banner banner-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : !result || result.data.length === 0 ? (
        <p className="muted">No users yet. Create the first one.</p>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Place of birth</th>
                  <th>DOB</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {result.data.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.primaryMobile}</td>
                    <td>{u.placeOfBirth}</td>
                    <td>{new Date(u.dateOfBirth).toLocaleDateString()}</td>
                    <td className="row-actions">
                      <Link to={`/users/${u.id}/edit`}>Edit</Link>
                      <button className="link danger" onClick={() => onDelete(u)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <nav className="pagination" aria-label="Pagination">
            <button
              className="button secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span className="muted">
              Page {result.page} of {result.totalPages || 1} · {result.total} total
            </span>
            <button
              className="button secondary"
              disabled={page >= result.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </nav>
        </>
      )}
    </main>
  );
}
