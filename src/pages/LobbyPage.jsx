import {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import {createMatch, joinMatch, startSingleMatch} from "../api.js";
import {
	Box,
	Button,
	Container,
	TextField,
	Typography,
	Paper,
	Stack,
	FormControl,
	InputLabel,
	Select,
	MenuItem,
	CircularProgress,
} from "@mui/material";

const TOPIC_CATEGORIES = [
	"동물 상식 퀴즈",
	"세계 지리 & 여행",
	"역사 상식 퀴즈",
	"과학 상식 퀴즈",
	"영화 & 드라마 퀴즈",
	"일반 상식 퀴즈",
	"자바 기초 문법",
	"파이썬 기초 문법",
	"알고리즘 & 자료구조",
	"웹 개발 기초",
];

function LobbyPage() {
	const navigate = useNavigate();
	const [nickname] = useState(() => localStorage.getItem("nickname") || "");
	const [joinId, setJoinId] = useState("");
	const [topic, setTopic] = useState(() => localStorage.getItem("selectedTopic") || TOPIC_CATEGORIES[0]);
	const [singleLoading, setSingleLoading] = useState(false);

	useEffect(() => {
		if (!nickname) {
			navigate("/");
		}
	}, [navigate, nickname]);

	const handleCreate = async () => {
		try {
			// 선택한 토픽을 저장해두고, MatchPage/ResultPage에서 fallback 용도로 사용
			localStorage.setItem("selectedTopic", topic);
			const match = await createMatch(nickname, topic);
			navigate(`/match/${match.id}`);
		} catch (e) {
			console.error(e);
			alert("방 생성 실패: " + e.message);
		}
	};

	const handleSinglePlay = async () => {
		if (!nickname) {
			alert("닉네임을 먼저 입력해주세요.");
			return;
		}
		if (!topic) {
			alert("토픽을 선택해주세요.");
			return;
		}
		try {
			setSingleLoading(true);
			// 선택한 토픽을 저장해두고, MatchPage/ResultPage에서 fallback 용도로 사용
			localStorage.setItem("selectedTopic", topic);
			const match = await startSingleMatch({
				nickname,
				topic,
				difficulty: "easy",
				count: 5,
			});
			navigate(`/match/${match.id}`);
		} catch (e) {
			console.error(e);
			alert("싱글 플레이 시작 실패: " + e.message);
		} finally {
			setSingleLoading(false);
		}
	};

	const handleJoin = async () => {
		const id = joinId.trim();
		if (!id) {
			alert("매치 ID를 입력해주세요.");
			return;
		}
		try {
			const match = await joinMatch(id, nickname);
			navigate(`/match/${match.id}`);
		} catch (e) {
			console.error(e);
			alert("방 참가 실패: " + e.message);
		}
	};

	return (
		<Container maxWidth='sm' sx={{mt: 6}}>
			{singleLoading && (
				<Box
					sx={{
						position: "fixed",
						inset: 0,
						bgcolor: "rgba(255,255,255,0.8)",
						zIndex: 2000,
						display: "flex",
						flexDirection: "column",
						justifyContent: "center",
						alignItems: "center",
					}}>
					<CircularProgress size={64} />
					<Box
						sx={{
							mt: 2,
							"@keyframes bounce": {
								"0%, 100%": {transform: "translateY(0)"},
								"50%": {transform: "translateY(-4px)"},
							},
							animation: "bounce 1.2s ease-in-out infinite",
						}}>
						<Typography variant='h6'>🤖AI 가 문제를 생성하고 있습니다...</Typography>
					</Box>
				</Box>
			)}
			<Paper elevation={3} sx={{p: 4, borderRadius: 3}}>
				<Typography variant='h4' fontWeight='bold' gutterBottom>
					QuizSync
				</Typography>
				<Typography variant='subtitle1' color='text.secondary' gutterBottom>
					안녕하세요, <strong>{nickname}</strong> 님 👋
				</Typography>

				<Stack spacing={3} mt={2}>
					<Box>
						<Typography variant='h6' gutterBottom>
							새 방 만들기
						</Typography>

						{/* 토픽 선택 */}
						<FormControl fullWidth sx={{mb: 2}}>
							<InputLabel id='topic-select-label'>퀴즈 토픽</InputLabel>
							<Select
								labelId='topic-select-label'
								label='퀴즈 토픽'
								value={topic}
								onChange={(e) => setTopic(e.target.value)}>
								{TOPIC_CATEGORIES.map((t) => (
									<MenuItem key={t} value={t}>
										{t}
									</MenuItem>
								))}
							</Select>
						</FormControl>

						<Button variant='contained' fullWidth onClick={handleCreate}>
							방 생성
						</Button>
					</Box>

					{/* 싱글 플레이 */}
					<Box>
						<Typography variant='h6' gutterBottom>
							싱글 플레이
						</Typography>

						<Button variant='outlined' color='secondary' fullWidth onClick={handleSinglePlay}>
							싱글 플레이 시작하기
						</Button>
					</Box>

					<Box>
						<Typography variant='h6' gutterBottom>
							이미 있는 방 참가
						</Typography>
						<Stack direction={{xs: "column", sm: "row"}} spacing={1}>
							<TextField fullWidth label='매치 ID' value={joinId} onChange={(e) => setJoinId(e.target.value)} />
							<Button variant='outlined' onClick={handleJoin} sx={{minWidth: {sm: 100}, mt: {xs: 1, sm: 0}}}>
								참가
							</Button>
						</Stack>
					</Box>
				</Stack>
			</Paper>
		</Container>
	);
}

export default LobbyPage;
