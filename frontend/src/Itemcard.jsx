function ItemCard(props) {
  return (
    <div className="item-card">
      <div className="item-card-image">
        {props.image_url ? (
          <img src={props.image_url} alt={props.name} />
        ) : (
          <span>Item Image</span>
        )}
      </div>

      <div className="item-card-content">
        <span className="item-status">{props.status}</span>
        <h3>{props.name}</h3>
        <p>Category: {props.category}</p>
        <p>Location: {props.location}</p>
      </div>
    </div>
  );
}

export default ItemCard;
