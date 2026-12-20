// Every workspace-scoped query must require WorkspaceScope to enforce tenant
// isolation. `workspaceId` must come from trusted server context only.
export interface WorkspaceScope {
  readonly workspaceId: string;
}
