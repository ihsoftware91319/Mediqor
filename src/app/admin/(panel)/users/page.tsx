import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDateTime } from '@/lib/utils';
import { ActionForm, ConfirmButton } from '@/components/admin/forms';
import { createUser, deleteUser } from '../../actions';

export const metadata = { title: 'Users' };

export default async function UsersPage() {
  const me = await requireUser('ADMIN');
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } });
  return (
    <>
      <div className="a-head"><div><h1>Users</h1><p>People who can sign in to this admin panel. Editors can manage content and leads; only administrators can manage users.</p></div></div>
      <div className="a-grid a-grid-main">
        <div className="a-card">
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>Name</th><th>Role</th><th>Last sign-in</th><th /></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="title-cell">{u.name}{u.id === me.sub && <span className="muted" style={{ fontWeight: 400 }}> (you)</span>}<div className="muted" style={{ fontWeight: 400, fontSize: '0.8rem' }}>{u.email}</div></td>
                    <td><span className={`pill ${u.role === 'ADMIN' ? 'pill-on' : 'pill-reviewing'}`}>{u.role === 'ADMIN' ? 'Administrator' : 'Editor'}</span></td>
                    <td className="muted tabular">{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Never'}</td>
                    <td className="actions">{u.id !== me.sub && <ConfirmButton action={deleteUser.bind(null, u.id)} small label="Remove" confirmText={`Remove ${u.name}'s access?`} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h2 style={{ fontSize: '1rem', marginBottom: 10 }}>Add a user</h2>
          <ActionForm action={createUser} submitLabel="Add user">
            <div className="a-field"><label htmlFor="u-name">Name</label><input id="u-name" name="name" type="text" required /></div>
            <div className="a-field"><label htmlFor="u-email">Email</label><input id="u-email" name="email" type="email" required /></div>
            <div className="a-field"><label htmlFor="u-pass">Temporary password</label><input id="u-pass" name="password" type="password" minLength={10} required autoComplete="new-password" /><div className="help">At least 10 characters. Ask them to change it after signing in.</div></div>
            <div className="a-field"><label htmlFor="u-role">Role</label><select id="u-role" name="role" defaultValue="EDITOR"><option value="EDITOR">Editor</option><option value="ADMIN">Administrator</option></select></div>
          </ActionForm>
        </div>
      </div>
    </>
  );
}
