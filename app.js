window.addEventListener('DOMContentLoaded', async () => {

  // === Participants ===
  let participants = ["Host - You"];
  const participantCountEl = document.getElementById("participantCount");
  const participantsList = document.getElementById("participantsList");

  if (participantCountEl) participantCountEl.innerText = participants.length;
  if (participantsList) {
    participants.forEach(p => {
      const li = document.createElement("li");
      li.textContent = p;
      participantsList.appendChild(li);
    });
  }

  // === Chat functionality ===
  const chatInput = document.getElementById("chatInput");
  const chatMessages = document.getElementById("chatMessages");
  const sendMsgBtn = document.getElementById("sendMsgBtn");

  if (sendMsgBtn && chatInput && chatMessages) {
    sendMsgBtn.onclick = () => {
      if (chatInput.value.trim() === "") return;
      const msg = document.createElement("div");
      msg.className = "message own";
      msg.innerText = chatInput.value;
      chatMessages.appendChild(msg);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      chatInput.value = "";
    };
  }

  // === Whiteboard ===
  const canvas = document.getElementById("whiteboard");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let drawing = false;
    let currentColor = "#000000";
    let currentTool = "pen";

    const colorPicker = document.getElementById("colorPicker");
    if (colorPicker) colorPicker.onchange = e => currentColor = e.target.value;

    const penBtn = document.getElementById("penBtn");
    const rectBtn = document.getElementById("rectBtn");
    const circleBtn = document.getElementById("circleBtn");

    if (penBtn) penBtn.onclick = () => currentTool = "pen";
    if (rectBtn) rectBtn.onclick = () => currentTool = "rect";
    if (circleBtn) circleBtn.onclick = () => currentTool = "circle";

    canvas.addEventListener("mousedown", () => drawing = true);
    canvas.addEventListener("mouseup", () => drawing = false);
    canvas.addEventListener("mousemove", e => {
      if (!drawing) return;
      const x = e.offsetX;
      const y = e.offsetY;

      ctx.fillStyle = currentColor;
      ctx.strokeStyle = currentColor;

      if (currentTool === "pen") {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (currentTool === "rect") {
        ctx.strokeRect(x - 20, y - 20, 40, 40);
      } else if (currentTool === "circle") {
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    const clearBoard = document.getElementById("clearBoard");
    if (clearBoard) clearBoard.onclick = () => ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // === Video Conferencing ===
  let localStream;
  const localVideo = document.getElementById("localVideo");

  async function startLocalVideo() {
    try {
      localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (localVideo) localVideo.srcObject = localStream;
      console.log("Camera and microphone are working");
    } catch (err) {
      console.error("Error accessing camera/microphone:", err);
      alert("Cannot access camera or microphone. Check permissions!");
    }
  }
  startLocalVideo();

  // === Meeting Controls ===
  let micOn = true, camOn = true, sharing = false, recording = false;

  const micBtn = document.getElementById("micBtn");
  const camBtn = document.getElementById("camBtn");
  const shareScreenBtn = document.getElementById("shareScreenBtn");
  const recordBtn = document.getElementById("recordBtn");
  const recordingIndicator = document.getElementById("recordingIndicator");

  if (micBtn) micBtn.onclick = () => {
    micOn = !micOn;
    micBtn.textContent = micOn ? "🎤" : "🔇";
    if (localStream) localStream.getAudioTracks().forEach(track => track.enabled = micOn);
    console.log("Mic:", micOn ? "ON" : "OFF");
  };

  if (camBtn) camBtn.onclick = () => {
    camOn = !camOn;
    camBtn.textContent = camOn ? "📷" : "🚫";
    if (localStream) localStream.getVideoTracks().forEach(track => track.enabled = camOn);
    console.log("Camera:", camOn ? "ON" : "OFF");
  };

  if (shareScreenBtn) shareScreenBtn.onclick = () => {
    sharing = !sharing;
    shareScreenBtn.textContent = sharing ? "🛑 Stop" : "🖥️ Share";
    console.log("Screen Sharing:", sharing ? "STARTED" : "STOPPED");
  };

  if (recordBtn) recordBtn.onclick = () => {
    recording = !recording;
    if (recordingIndicator) recordingIndicator.style.display = recording ? "block" : "none";
    recordBtn.textContent = recording ? "⏹️ Stop" : "⏺️ Record";
    console.log("Recording:", recording ? "ON" : "OFF");
  };

  // === File sharing ===
  const fileUpload = document.getElementById("fileUpload");
  const sharedFiles = document.getElementById("sharedFiles");
  if (fileUpload && sharedFiles) {
    fileUpload.onchange = e => {
      const li = document.createElement("li");
      li.textContent = e.target.files[0].name;
      sharedFiles.appendChild(li);
    };
  }

  // === Web3 Wallet Connection ===
  let provider, signer, contract;
  const contractAddress = "0xd9145CCE52D386f254917e481eB44e9943F39138";
  const contractABI = [ /* Your ABI goes here */ ];

  async function connectWallet() {
    if (window.ethereum) {
      provider = new ethers.providers.Web3Provider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      signer = provider.getSigner();
      contract = new ethers.Contract(contractAddress, contractABI, signer);

      const userAddressEl = document.getElementById("walletAddress");
      const userAddress = await signer.getAddress();
      if (userAddressEl) userAddressEl.innerText = "Connected: " + userAddress;
      console.log("Wallet connected:", userAddress);
    } else {
      alert("Please install MetaMask!");
    }
  }

  const connectBtn = document.getElementById("connectWalletBtn");
  if (connectBtn) connectBtn.onclick = connectWallet;

});
