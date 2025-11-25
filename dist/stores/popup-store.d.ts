export declare function usePopupStore(): {
    openPopupId: import("vue").Ref<string | null, string | null>;
    open(id?: string | null): void;
    close(id?: string | null): void;
};
export default usePopupStore;
