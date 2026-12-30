const base = window.APP_CONFIG.API_URL;

function serverPrintout(input) {
    document.getElementById("loginResponse").innerHTML = input
}

document.getElementById("login-button").addEventListener("click", async () =>
{
  let username = document.getElementById("username").value;
  let password = document.getElementById("password").value;
  let response = await fetch(`${base}/api/login`,
    {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: username,
        password: password
      })
    })
  if (response.ok) {
    window.location.replace("/");
  } else {
    serverPrintout("Incorrect username or password")
  }
  })
