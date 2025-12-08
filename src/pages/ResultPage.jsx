import {useEffect, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {getMatch} from "../api.js";
import {Box, Button, Chip, CircularProgress, Container, Divider, Paper, Stack, Typography} from "@mui/material";

function ResultPage() {
	const {matchId} = useParams();
	const navigate = useNavigate();
	const [match, setMatch] = useState(null);
	const [loading, setLoading] = useState(true);
	const [nickname] = useState(() => localStorage.getItem("nickname") || "");

	useEffect(() => {
		const fetchMatch = async () => {
			try {
				const data = await getMatch(matchId);
				setMatch(data);
			} catch (e) {
				console.error(e);
				alert("결과를 불러오지 못했습니다: " + e.message);
				navigate("/lobby");
			} finally {
				setLoading(false);
			}
		};
		fetchMatch();
	}, [matchId, navigate]);

	if (loading || !match) {
		return (
			<Container maxWidth='sm' sx={{mt: 8, textAlign: "center"}}>
				<CircularProgress />
				<Typography variant='body1' sx={{mt: 2}}>
					결과를 불러오는 중입니다...
				</Typography>
			</Container>
		);
	}

	const {hostNickname, hostScore = 0, guestNickname, guestScore = 0} = match;

	const isSingleMode = !guestNickname;

	let resultText;
	let winnerNickname = null;
	let myResultText = "";

	if (isSingleMode) {
		resultText = "싱글 플레이 결과";

		if (nickname && nickname === hostNickname) {
			myResultText = `당신의 점수는 ${hostScore}점입니다 🎉`;
		} else {
			myResultText = `${hostNickname}님의 점수는 ${hostScore}점입니다.`;
		}
	} else {
		resultText = "무승부!";

		if (hostScore > guestScore) {
			resultText = `${hostNickname} 승리!`;
			winnerNickname = hostNickname;
		} else if (guestNickname && guestScore > hostScore) {
			resultText = `${guestNickname} 승리!`;
			winnerNickname = guestNickname;
		}

		if (nickname && winnerNickname) {
			if (nickname === winnerNickname) {
				myResultText = "축하합니다! 당신이 이겼어요 🎉";
			} else {
				myResultText = "아쉽지만 이번에는 패배했습니다 😢";
			}
		} else if (!winnerNickname) {
			myResultText = "두 플레이어 모두 같은 점수로 무승부입니다.";
		}
	}

	const selectedTopic = match.topic || "일반 상식 퀴즈";

	return (
		<Container maxWidth='sm' sx={{mt: 6, mb: 4}}>
			<Paper
				elevation={4}
				sx={{
					p: 4,
					borderRadius: 3,
					textAlign: "center",
				}}>
				<Typography variant='h4' fontWeight='bold' gutterBottom>
					경기 결과
				</Typography>

				<Chip
					label={resultText}
					color={winnerNickname ? "success" : "default"}
					sx={{mt: 1, mb: 2, fontSize: 16, height: 32}}
				/>

				{myResultText && (
					<Typography variant='subtitle1' sx={{mt: 1, mb: 2}} color='text.secondary'>
						{myResultText}
					</Typography>
				)}

				<Typography variant='body2' color='text.secondary' sx={{mb: 2}}>
					토픽: {selectedTopic}
				</Typography>

				<Divider sx={{my: 3}} />

				{/* 점수판 */}
				{isSingleMode ? (
					<Stack direction='column' spacing={1} justifyContent='center' alignItems='center'>
						<Typography variant='subtitle2' color='text.secondary'>
							플레이어
						</Typography>
						<Typography variant='h6' fontWeight='bold'>
							{hostNickname}
						</Typography>
						<Typography variant='h4' sx={{mt: 0.5}}>
							{hostScore}점
						</Typography>
					</Stack>
				) : (
					<Stack direction='row' spacing={3} justifyContent='center' alignItems='center'>
						<Box>
							<Typography variant='subtitle2' color='text.secondary'>
								Host
							</Typography>
							<Typography variant='h6' fontWeight='bold'>
								{hostNickname}
							</Typography>
							<Typography variant='h5' sx={{mt: 0.5}}>
								{hostScore}점
							</Typography>
						</Box>

						<Typography variant='h6' color='text.secondary'>
							VS
						</Typography>

						<Box>
							<Typography variant='subtitle2' color='text.secondary'>
								Guest
							</Typography>
							<Typography variant='h6' fontWeight='bold'>
								{guestNickname ?? "Guest"}
							</Typography>
							<Typography variant='h5' sx={{mt: 0.5}}>
								{guestScore}점
							</Typography>
						</Box>
					</Stack>
				)}

				<Divider sx={{my: 3}} />

				<Stack spacing={1.5}>
					<Button variant='contained' fullWidth onClick={() => navigate("/lobby")}>
						로비로 돌아가기
					</Button>
					<Button variant='outlined' fullWidth onClick={() => navigate(`/match/${matchId}`)}>
						매치 화면으로 돌아가기
					</Button>
				</Stack>
			</Paper>
		</Container>
	);
}

export default ResultPage;
