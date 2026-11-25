"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Callout, ErrorBox, Note } from "@/components/ui/Field";
import { Box } from "@/components/ui/Layout";
import {
  readShareFile, requestShareAccess, shareStatus, shareSupported, writeShareFile,
} from "@/lib/storage/share-client";
import { FolderPicker } from "@/components/work/FolderPicker";
import { friendlyError } from "@/lib/domain/errors";

const CHECK = ["_portal-check"];

/** Connect the office folder once per laptop and prove we can write and read it. */
export function OfficeFolderCheck() {
  const [state, setState] = useState<"loading" | "unsupported" | "none" | "prompt" | "connected">("loading");
  const [folder, setFolder] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  // Picking asks Admin's folder PIN first (owner 2026-11-16).
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    const load = shareSupported() ? shareStatus() : Promise.resolve(null);
    load.then((s) => {
      if (!s) return setState("unsupported");
      setFolder(s.dir?.name ?? "");
      setState(s.permission === "none" ? "none" : s.permission === "granted" ? "connected" : "prompt");
    });
  }, []);

  async function test(dir: FileSystemDirectoryHandle) {
    const stamp = new Date().toISOString();
    await writeShareFile(dir, CHECK, "test.txt", `J&S portal check ${stamp}`);
    const back = await (await readShareFile(dir, CHECK, "test.txt")).text();
    if (!back.includes(stamp)) throw new Error("The file read back does not match.");
    setResult(`Connected · test file written and read in ${dir.name}\\_portal-check`);
  }

  async function picked(dir: FileSystemDirectoryHandle) {
    setError("");
    setFolder(dir.name);
    setState("connected");
    await test(dir).catch((e) => setError(friendlyError(e)));
  }

  async function allow() {
    setError("");
    const { dir } = await shareStatus();
    if (dir && (await requestShareAccess(dir)) === "granted") {
      setState("connected");
      await test(dir).catch((e) => setError(String(e)));
    }
  }

  if (state === "loading") return null;
  if (state === "unsupported") return <ErrorBox>This browser cannot save to the office folder. Please use Chrome or Edge.</ErrorBox>;

  return (
    <Box>
      {state === "prompt" && <Callout>Office folder <b>{folder}</b> needs your permission again for this session.</Callout>}
      {picking && <FolderPicker onPicked={picked} onClose={() => setPicking(false)} />}
      {state === "none" && <Callout>Pick <b>\\srv-1\F</b> (the local server), or a USB when the server is down. It needs Admin&apos;s folder PIN.</Callout>}
      {folder && state === "connected" && <Note>This PC saves print files in <b className="font-mono">{folder}</b>.</Note>}
      {error && <ErrorBox>{error}</ErrorBox>}
      {result && <Note className="!text-ok">{result}</Note>}
      <div className="flex flex-wrap gap-2.5">
        {state === "prompt" && <Button variant="primary" onClick={allow}>Allow access</Button>}
        <Button variant={state === "none" ? "primary" : "default"} onClick={() => setPicking(true)}>
          {state === "none" ? "Connect office folder" : "Choose a different folder"}
        </Button>
      </div>
      <Note>If the network path cannot be picked, map it as a drive first: <span className="font-mono">net use J: \\srv-1\F /persistent:yes</span> and pick J:\</Note>
    </Box>
  );
}
