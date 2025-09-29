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

  // === Chat ===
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

  // 🎤 Mic
  if (micBtn) micBtn.onclick = async () => {
    micOn = !micOn;
    micBtn.textContent = micOn ? "🎤" : "🔇";

    if (micOn) {
      const newStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      newStream.getAudioTracks().forEach(track => localStream.addTrack(track));
    } else {
      if (localStream) {
        localStream.getAudioTracks().forEach(track => {
          track.stop();
          localStream.removeTrack(track);
        });
      }
    }
    console.log("Mic:", micOn ? "ON" : "OFF");
  };

  // 📷 Camera
  if (camBtn) camBtn.onclick = async () => {
    camOn = !camOn;
    camBtn.textContent = camOn ? "📷" : "🚫";

    if (camOn) {
      const newStream = await navigator.mediaDevices.getUserMedia({ video: true });
      newStream.getVideoTracks().forEach(track => localStream.addTrack(track));
      if (localVideo) localVideo.srcObject = localStream;
    } else {
      if (localStream) {
        localStream.getVideoTracks().forEach(track => {
          track.stop();
          localStream.removeTrack(track);
        });
      }
      if (localVideo) localVideo.srcObject = null;
    }
    console.log("Camera:", camOn ? "ON" : "OFF");
  };

  // Screen share toggle
  if (shareScreenBtn) shareScreenBtn.onclick = async () => {
    if (!sharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = screenStream.getVideoTracks()[0];
        if (localVideo) localVideo.srcObject = screenStream;
        screenTrack.onended = stopScreenShare;
        sharing = true;
        shareScreenBtn.textContent = "🛑 Stop";
        console.log("Screen Sharing: STARTED");
      } catch (err) {
        console.error("Error sharing screen:", err);
        alert("Failed to share screen.");
      }
    } else stopScreenShare();
  };

  async function stopScreenShare() {
    try {
      const camStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStream = camStream;
      if (localVideo) localVideo.srcObject = camStream;
      sharing = false;
      shareScreenBtn.textContent = "🖥️ Share";
      console.log("Screen Sharing: STOPPED");
    } catch (err) {
      console.error("Error restoring camera:", err);
      alert("Could not restore camera.");
    }
  }

  // === Recording ===
  let recordingStream;
  let mediaRecorder;
  let recordedChunks = [];

  if (recordBtn) recordBtn.onclick = async () => {
    recording = !recording;

    if (recording) {
      recordedChunks = [];
      recordingStream = localVideo.srcObject;
      if (!recordingStream) return alert("No stream to record!");

      let options = { mimeType: "video/webm; codecs=vp9" };
      if (!MediaRecorder.isTypeSupported(options.mimeType)) options = { mimeType: "video/webm" };

      mediaRecorder = new MediaRecorder(recordingStream, options);

      mediaRecorder.ondataavailable = e => { if (e.data.size > 0) recordedChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "recording.webm";
        a.click();
      };

      mediaRecorder.start();
      if (recordingIndicator) recordingIndicator.style.display = "block";
      recordBtn.textContent = "⏹️ Stop";
      console.log("Recording: STARTED");

    } else {
      if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
      if (recordingIndicator) recordingIndicator.style.display = "none";
      recordBtn.textContent = "⏺️ Record";
      console.log("Recording: STOPPED");
    }
  };

  // === File Sharing ===
  const fileUpload = document.getElementById("fileUpload");
  const sharedFiles = document.getElementById("sharedFiles");

  if (fileUpload && sharedFiles) {
    fileUpload.onchange = e => {
      const file = e.target.files[0];
      if (!file) return;

      const li = document.createElement("li");
      li.style.cursor = "pointer";
      li.textContent = file.name;

      const fileURL = URL.createObjectURL(file);
      li.onclick = () => {
        const a = document.createElement("a");
        a.href = fileURL;
        a.download = file.name;
        a.click();
      };

      sharedFiles.appendChild(li);
      e.target.value = "";
    };
  }

  // === Web3 Wallet ===
  const connectBtn = document.getElementById("connectWalletBtn");
  const walletAddressEl = document.getElementById("walletAddress");

  async function connectWallet() {
    if (window.ethereum) {
      provider = new ethers.providers.Web3Provider(window.ethereum);
      try {
        await provider.send("eth_requestAccounts", []);
        signer = provider.getSigner();
        contract = new ethers.Contract(contractAddress, contractABI, signer);

        const userAddress = await signer.getAddress();
        if (walletAddressEl) walletAddressEl.innerText = "Connected: " + userAddress;
        if (connectBtn) connectBtn.innerText = "Connected";
        console.log("Wallet connected:", userAddress);
      } catch (error) {
        console.error("User denied account access", error);
      }
    } else {
      alert("Please install MetaMask!");
    }
  }

  if (connectBtn) connectBtn.addEventListener("click", connectWallet);

});
