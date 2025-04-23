
import { useState } from "react";
import "../styles/index.css";
import { Button } from "@/components/ui/button"
import { commands } from "../bindings";
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/clienti')({
  component: Clienti,
})

export default function Clienti() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name,] = useState("test");

  const [users, setUsers] = useState("Get Users")


  async function greet() {
    setGreetMsg(await commands.greet(name));
  }

  async function fetchUsers() {
    const usersMsg = await commands.users();
    if (usersMsg.status === "ok") {
      setUsers(usersMsg.data);
    } else {
      setUsers("Error fetching users");
    }
  }

  return (<>
    <h1>Clienti</h1>
    <h1>{greetMsg}</h1>

    <Button onClick={greet}>Click me</Button>

    <Button onClick={fetchUsers}>{users}</Button>
  </>)
}
