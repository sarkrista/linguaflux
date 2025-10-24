import { useEffect } from "react";

const usePageTitle = (title: string) => {
    useEffect(() => {
        document.title = `${title} • linguaflux`;
    }, [title]);
}

export default usePageTitle;