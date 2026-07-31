import { useDeferredValue, useEffect, useState } from "react";
import { Link } from "react-router";
import { requestJson } from "../lib/api";
import type { AdminEvent, AdminUser } from "../types/admin";

type AdminTab = "users" | "events";

function formatDateRange(event: AdminEvent) {
  const start = new Date(event.startTime);
  const end = new Date(event.endTime);
  return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
}

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>("users");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function loadRows() {
      setIsLoading(true);
      setError(null);

      try {
        const query = deferredSearch.trim()
          ? `?q=${encodeURIComponent(deferredSearch.trim())}`
          : "";

        if (activeTab === "users") {
          const nextUsers = await requestJson<AdminUser[]>(
            `/api/admin/users${query}`,
          );
          if (!isCancelled) setUsers(nextUsers);
        } else {
          const nextEvents = await requestJson<AdminEvent[]>(
            `/api/admin/events${query}`,
          );
          if (!isCancelled) setEvents(nextEvents);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load admin information.",
          );
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    void loadRows();

    return () => {
      isCancelled = true;
    };
  }, [activeTab, deferredSearch]);

  async function updateOrganizer(user: AdminUser, isOrganizer: boolean) {
    setUpdatingUserId(user.id);
    setError(null);

    try {
      const updatedUser = await requestJson<AdminUser>(
        `/api/admin/users/${user.id}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({
            role: isOrganizer ? "ORGANIZER" : "USER",
          }),
        },
      );
      setUsers((current) =>
        current.map((item) => (item.id === updatedUser.id ? updatedUser : item)),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update this user.",
      );
    } finally {
      setUpdatingUserId(null);
    }
  }

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Administration</p>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="subtitle">Manage platform users and events.</p>
        </div>
      </header>

      <section className="panel admin-panel">
        <div className="admin-toolbar">
          <div className="admin-tabs" role="tablist" aria-label="Admin sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "users"}
              className={activeTab === "users" ? "admin-tab active" : "admin-tab"}
              onClick={() => setActiveTab("users")}
            >
              Users
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "events"}
              className={activeTab === "events" ? "admin-tab active" : "admin-tab"}
              onClick={() => setActiveTab("events")}
            >
              Events
            </button>
          </div>

          <label className="admin-search">
            <span className="visually-hidden">
              Search {activeTab}
            </span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${activeTab}`}
            />
          </label>
        </div>

        {error && <p className="form-message form-message-error">{error}</p>}

        {isLoading ? (
          <p className="admin-status muted">Loading {activeTab}...</p>
        ) : activeTab === "users" ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Organizer</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong>{user.name}</strong>
                      <span>@{user.username}</span>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className="role-label">{user.role}</span>
                    </td>
                    <td>
                      {user.role === "ADMIN" ? (
                        <span className="muted">Admin</span>
                      ) : (
                        <input
                          type="checkbox"
                          aria-label={`Set ${user.name} as organizer`}
                          checked={user.role === "ORGANIZER"}
                          disabled={updatingUserId === user.id}
                          onChange={(event) =>
                            void updateOrganizer(user, event.target.checked)
                          }
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <p className="admin-status muted">No users found.</p>
            )}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Organizer</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <strong>{event.title}</strong>
                      <span>{event.privacyLevel}</span>
                    </td>
                    <td>{formatDateRange(event)}</td>
                    <td>
                      {event.organizer?.name ?? "No organizer"}
                      {event.organizer && (
                        <span>@{event.organizer.username}</span>
                      )}
                    </td>
                    <td>
                      <Link
                        to={`/events/${event.id}/edit`}
                        className="button button-secondary admin-edit"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {events.length === 0 && (
              <p className="admin-status muted">No events found.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;
