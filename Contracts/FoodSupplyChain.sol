pragma solidity ^0.8.0;

contract FoodSupplyChain {

    struct FoodItem {
        uint id;
        string name;
        string origin;
        string status;
        address owner;
    }

    mapping(uint => FoodItem) public items;
    uint public itemCount;

    event FoodAdded(uint id, string name, string origin);
    event FoodShipped(uint id);
    event FoodReceived(uint id);

    function addFood(string memory name, string memory origin) public {

        itemCount++;

        items[itemCount] = FoodItem(
            itemCount,
            name,
            origin,
            "Produced",
            msg.sender
        );

        emit FoodAdded(itemCount, name, origin);
    }

    function shipFood(uint id) public {

        require(id > 0 && id <= itemCount, "Invalid food ID");

        items[id].status = "In Transport";

        emit FoodShipped(id);
    }

    function receiveFood(uint id) public {

        require(id > 0 && id <= itemCount, "Invalid food ID");

        items[id].status = "At Retailer";

        emit FoodReceived(id);
    }

    function verifyFood(uint id)
        public
        view
        returns (
            string memory,
            string memory,
            string memory
        )
    {
        require(id > 0 && id <= itemCount, "Invalid food ID");

        FoodItem memory item = items[id];

        return (
            item.name,
            item.origin,
            item.status
        );
    }

    function getAllItems() public view returns (FoodItem[] memory) {

        FoodItem[] memory allItems = new FoodItem[](itemCount);

        for (uint i = 1; i <= itemCount; i++) {
            allItems[i - 1] = items[i];
        }

        return allItems;
    }
}