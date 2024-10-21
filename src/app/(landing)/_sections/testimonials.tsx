import Marquee from "react-fast-marquee";
import Image from "next/image";

const Testimonials = () => {
	return (
		<div className="w-full flex flex-col gap-14 items-center justify-center p-4 sm:p-8">
			<div className="flex flex-col items-start md:items-center justify-start md:justify-center md:gap-5 gap-3 max-w-2xl md:text-center text-left text-primary">
				<h2 className="md:text-5xl text-3xl font-bold">
					What our customers say
				</h2>
				<p className="md:text-lg text-base text-gray-600 font-medium">
					Our customers love us and we love them back! ❤️
				</p>
			</div>

			<div className="flex flex-col items-center justify-center w-full">
				<Marquee
					direction="left"
					autoFill
					pauseOnHover
					gradient
					gradientWidth="50px"
					gradientColor="#EFFDE0"
					speed={30}
				>
					{testimonials.map((testimonial, i: number) => (
						<TestimonialCard
							key={i}
							testimonial={testimonial.testimonial}
							user={testimonial.user}
						/>
					))}
				</Marquee>

				<Marquee
					direction="right"
					autoFill
					pauseOnHover
					gradient
					gradientWidth="50px"
					gradientColor="#EFFDE0"
					speed={30}
				>
					{testimonials.map((testimonial, i: number) => (
						<TestimonialCard
							key={i}
							testimonial={testimonial.testimonial}
							user={testimonial.user}
						/>
					))}
				</Marquee>
			</div>
		</div>
	);
};

export default Testimonials;

interface User {
	name: string;
	designation: string;
	image: string;
}

interface TestimonialProps {
	testimonial: string;
	user: User;
}

const TestimonialCard: React.FC<TestimonialProps> = ({ testimonial, user }) => {
	return (
		<div className="bg-[#DEF4C6] w-[400px] m-4 rounded-lg p-4 flex flex-col items-start justify-between gap-5 min-h-[240px] border">
			<p className="text-base text-gray-800">{testimonial}</p>

			<div className="flex items-center gap-2">
				<div className="w-10 h-10 rounded-full overflow-hidden relative">
					<Image
						src={user.image}
						layout="fill"
						objectFit="cover"
						alt={user.name}
					/>
				</div>
				<div className="flex flex-col items-start">
					<h3 className="text-base font-bold">{user.name}</h3>
					<p className="text-[13px] text-gray-700">@{user.designation}</p>
				</div>
			</div>
		</div>
	);
};

const testimonials = [
	{
		testimonial:
			"This AI chatbot has revolutionized how I manage my digital life. It's like having a personal assistant in my pocket, accessible through WhatsApp. The web interface makes it even easier to organize and retrieve my files.",
		user: {
			name: "Sarah K.",
			designation: "Marketing Executive",
			image: "/images/users/1.png",
		},
	},
	{
		testimonial:
			"Incredibly intuitive. Saves me hours every week. The combination of WhatsApp chat and web portal is genius!",
		user: {
			name: "Mike R.",
			designation: "Entrepreneur",
			image: "/images/users/2.png",
		},
	},
	{
		testimonial:
			"As a researcher, quick access to my files is crucial. This AI-powered system has transformed how I work. The ability to retrieve any file through a simple WhatsApp message is game-changing.",
		user: {
			name: "Dr. Emily Chen",
			designation: "Research Scientist",
			image: "/images/users/3.png",
		},
	},
	{
		testimonial:
			"Top-notch service! The AI understands context brilliantly. The web interface is a joy to use. I can't imagine my digital life without it now.",
		user: {
			name: "Tom L.",
			designation: "Student",
			image: "/images/users/4.png",
		},
	},
	{
		testimonial:
			"The web interface is sleek and user-friendly. It complements the WhatsApp bot perfectly, giving me full control over my digital assets.",
		user: {
			name: "Jessica M.",
			designation: "Lawyer",
			image: "/images/users/5.png",
		},
	},
	{
		testimonial:
			"Life-changing app. Period. Never losing track of my files again! The AI is incredibly smart and the web interface is a breeze to use.",
		user: {
			name: "Alex T.",
			designation: "Freelancer",
			image: "/images/users/1.png",
		},
	},
	{
		testimonial:
			"The AI's ability to understand and retrieve exactly what I need is impressive. The web dashboard provides great insights into my usage patterns.",
		user: {
			name: "Robert J.",
			designation: "IT Manager",
			image: "/images/users/2.png",
		},
	},
	{
		testimonial:
			"As an educator, I'm always juggling multiple documents. This system has made my life so much easier. Kudos to the team!",
		user: {
			name: "Lisa N.",
			designation: "Teacher",
			image: "/images/users/3.png",
		},
	},
	{
		testimonial:
			"The seamless integration between WhatsApp and the web portal is fantastic. I can manage everything on the go or dive deep into analytics on my desktop.",
		user: {
			name: "David W.",
			designation: "Business Analyst",
			image: "/images/users/4.png",
		},
	},
	{
		testimonial:
			"Simply brilliant! The AI's understanding of context when searching for files is mind-blowing. The web interface is a joy to use. So much better than traditional cloud storage. Quite simply, a game-changer. So much better than traditional cloud storage. Quite simply, a game-changer.",
		user: {
			name: "Emma S.",
			designation: "Graphic Designer",
			image: "/images/users/5.png",
		},
	},
];
