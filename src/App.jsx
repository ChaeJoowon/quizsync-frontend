import {Routes, Route} from "react-router-dom";
import NicknamePage from "./pages/NicknamePage.jsx";
import LobbyPage from "./pages/LobbyPage.jsx";
import MatchPage from "./pages/MatchPage.jsx";
import ResultPage from "./pages/ResultPage.jsx";

function App() {
	return (
		<Routes>
			<Route path='/' element={<NicknamePage />} />
			<Route path='/lobby' element={<LobbyPage />} />
			<Route path='/match/:matchId' element={<MatchPage />} />
			<Route path='/result/:matchId' element={<ResultPage />} />
		</Routes>
	);
}

export default App;
