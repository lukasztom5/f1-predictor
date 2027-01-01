import { useState, type FormEvent } from "react";

export function AccountForm() {
  const [nickname, setNickname] = useState("");
  const [pin, setPin] = useState("");
  const [pinRepeat, setPinRepeat] = useState("");
  const [showRepeat, setShowRepeat] = useState(false);
  const [message, setMessage] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
	try {
		const body = showRepeat ? { nickname, pin, pinRepeat } : { nickname, pin };
		const response = await fetch("/api/login-or-create-account", {
		  method: "POST",
		  headers: { "Content-Type": "application/json" },
		  body: JSON.stringify(body),
		});
		const data = await response.json();

		if (response.status === 201) {
		  setNickname("");
		  setPin("");
		  setPinRepeat("");
		  setShowRepeat(false);
		  setMessage(data.message);
		} else if (response.status === 200 && data.message === undefined) {
		  await fetch("/api/ranking/2026", {
			headers: { Authorization: `Bearer ${data.token}` },
		  });
		  setLoggedIn(true);
		} else {
		  setShowRepeat(response.status === 200);
		  setMessage(data.message);
		}
	} catch {
		setMessage("Server is unavailable");
	}
  }

  if (loggedIn) {
    return <h1>Season ranking</h1>;
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="nickname">Nickname</label>
      <input id="nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} />

      <label htmlFor="pin">PIN</label>
      <input id="pin" type="password" value={pin} onChange={(e) => setPin(e.target.value)} />

      {showRepeat && (
        <>
          <label htmlFor="pin-repeat">Repeat PIN</label>
          <input id="pin-repeat" type="password" value={pinRepeat} onChange={(e) => setPinRepeat(e.target.value)} />
        </>
      )}

      <button type="submit">Submit</button>
      <p role="status">{message}</p>
    </form>
  );
}