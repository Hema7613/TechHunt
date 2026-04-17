import { BrowserRouter, Routes, Route } from "react-router-dom";
import EventsList from "./pages/EventsList";
import AddEvent from "./pages/AddEvent";
import EditEvent from "./pages/EditEvent";
import "./styles.css";



export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<EventsList />} />
        <Route path="/add" element={<AddEvent />} />
        <Route path="/edit/:id" element={<EditEvent />} />
      </Routes>
    </BrowserRouter>
  );
}
