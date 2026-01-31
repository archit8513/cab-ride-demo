import { Socket, Server } from "socket.io";
import http from "http";
import { API_URL, FrontEnd_Origin, PORT } from "../constant/general";
import { getRoomId } from "../utils/server";

const server = http.createServer();

const io = new Server(server, {
  cors: {
    origin: FrontEnd_Origin,
  },
});

const fetchCabServiceData = async (cabId: string) => {
  const res = await fetch(`${API_URL}/cabs/${cabId}`, {
    method: "GET",
    credentials: "include",
  });

  return await res.json();
};

// let connections =

io.on("connection", (socket: Socket) => {
  let intervalId: NodeJS.Timeout;

  socket.on("getCab", (data) => {
    socket.join(getRoomId(data.requestId, data.cabId));
  });

  socket.on("startPickUP", (data) => {
    socket.join(getRoomId(data.requestId, data.cabId));

    socket.broadcast.emit("cabRideStart", data);
  });

  socket.on("sendCabLocation", async (data) => {
    let cabData = await fetchCabServiceData(data.cabId);
    cabData = {
      ...cabData,
      lat: data.location?.lat,
      lng: data.location?.lng,
    };

    socket.to(getRoomId(data.requestId, data.cabId)).emit("cabsData", cabData);
  });

  socket.on("reachedLocation", (data) => {
    clearInterval(intervalId);
    socket
      .to(getRoomId(data.requestId, data.cabId))
      .emit("driverReachedLocation", data);
  });

  socket.on("cancelCab", (data) => {
    clearInterval(intervalId);
    socket.to(getRoomId(data.requestId, data.cabId)).emit("cancelRide", data);
  });
  socket.on("disconnect", () => {
    clearInterval(intervalId);
  });
});

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
