// NOT CONNECTED YET: no account is created and no password is checked, so both of these always succeed.
// Connect the real account service here. Each receives the details from its form (`signUp` gets name, email
// and password; `logIn` gets email and password). Throw an Error to show its message on the page.
// Then set `accountsReady` to true: until then Login and Signup show "coming soon" instead of their forms.
export const accountsReady = false;

export async function signUp() {}
export async function logIn() {}
