export default function ConfirmDialog({ message, onYes, onNo, busy }) {
    return (
        <div className="overlay">
            <div className="dialog" data-testid="confirm-dialog" role="dialog">
                <p>{message}</p>
                <div className="form-actions">
                    <button type="button" className="btn btn-outline" data-testid="confirm-no" onClick={onNo} disabled={busy}>Huỷ</button>
                    <button type="button" className="btn btn-primary" data-testid="confirm-yes" onClick={onYes} disabled={busy}>Đồng ý</button>
                </div>
            </div>
        </div>
    );
}