import { useQuery } from "@tanstack/react-query";
import { PlusCircle } from "lucide-react";
import "./App.css";
import { Button } from "./components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "./components/ui/item";

const url =
	"https://kkemjjtzapmmbhhkzrsso6odum0hlgng.lambda-url.ap-southeast-1.on.aws/";

function App() {
	const {
		data: { data: tasks },
		isLoading,
		isError,
		isFetching,
		isRefetching,
	} = useQuery({
		queryKey: ["tasks"],
		queryFn: () => fetch(url).then((res) => res.json()),
	});

	return (
		<main className="w-full mx-auto p-4 max-w-3xl">
			<div className="grid grid-cols-1 gap-10">
				<div className="ms-auto">
					<Button size="lg" type="button" className="cursor-pointer">
						<PlusCircle />
						Add New Task
					</Button>
				</div>
				<div className="grid grid-cols-1 gap-4">
					{tasks?.length ? (
						tasks.map((task) => (
							<Item key={task.pk}>
								<ItemContent>
									<ItemTitle>{task.title}</ItemTitle>
									<ItemDescription>{task.description}</ItemDescription>
								</ItemContent>
								<ItemActions>
									<Button>Action</Button>
								</ItemActions>
							</Item>
						))
					) : (
						<div>No tasks found</div>
					)}
				</div>
			</div>
		</main>
	);
}

export default App;
